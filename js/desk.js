//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript UTF8 Support (optional)
//
// Copyright (c) 2011 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

!function(qrcode) {

  //---------------------------------------------------------------------
  // overwrite qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

}(qrcode);

;
/* Waad guest import: reads a guest list from Excel (.xlsx) or CSV and turns it into guests.
   .xlsx is a zip of XML files; it is unpacked with the browser's own DecompressionStream, so no library is needed.
   toGuests() finds the columns by their header (الاسم، المقاعد، الجوال، الجهة، الطاولة) or, without a header, by order. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.WaadImport = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------- CSV ----------
  function parseCsv(text) {
    text = String(text || '').replace(/^﻿/, '');
    const first = text.split(/\r?\n/)[0] || '';
    const sep = (first.match(/\t/g) || []).length > (first.match(/[,،;]/g) || []).length ? '\t' : (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : /,/.test(first) ? ',' : '،';
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
      if (c === '"' && cell === '') q = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.map(r => r.map(x => x.trim())).filter(r => r.some(Boolean));
  }

  // ---------- XLSX (first sheet) ----------
  async function unzip(buf) {
    const u8 = new Uint8Array(buf), dv = new DataView(buf), files = {};
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('الملف ليس ملف Excel صالحاً');
    let p = dv.getUint32(eocd + 16, true); const n = dv.getUint16(eocd + 10, true);
    const dec = new TextDecoder();
    for (let k = 0; k < n; k++) {
      const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nl));
      files[name] = { method, size, off };
      p += 46 + nl + xl + cl;
    }
    const read = async name => {
      const f = files[name]; if (!f) return '';
      const start = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true);
      const data = u8.subarray(start, start + f.size);
      if (f.method === 0) return dec.decode(data);
      const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return await new Response(ds).text();
    };
    return { files, read };
  }
  const colNum = ref => { let n = 0; for (const ch of ref.replace(/\d+/g, '')) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
  async function parseXlsx(buf) {
    const z = await unzip(buf); const P = new DOMParser();
    const ss = await z.read('xl/sharedStrings.xml');
    const strings = ss ? [...P.parseFromString(ss, 'application/xml').getElementsByTagName('si')].map(si => [...si.getElementsByTagName('t')].map(t => t.textContent).join('')) : [];
    const sheet = Object.keys(z.files).filter(f => /^xl\/worksheets\/sheet\d+\.xml$/.test(f)).sort((a, b) => parseInt(a.match(/\d+/)) - parseInt(b.match(/\d+/)))[0];
    if (!sheet) throw new Error('لم نجد ورقة داخل ملف Excel');
    const doc = P.parseFromString(await z.read(sheet), 'application/xml');
    return [...doc.getElementsByTagName('row')].map(r => {
      const out = [];
      [...r.getElementsByTagName('c')].forEach(c => {
        const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], is = c.getElementsByTagName('is')[0];
        const val = t === 's' ? strings[+(v && v.textContent)] || '' : t === 'inlineStr' ? (is ? is.textContent : '') : v ? v.textContent : '';
        out[colNum(c.getAttribute('r') || 'A')] = String(val).trim();
      });
      return Array.from(out, x => x || '');
    }).filter(r => r.some(Boolean));
  }

  async function read(file) {
    if (/\.xlsx$/i.test(file.name)) return parseXlsx(await file.arrayBuffer());
    if (/\.xls$/i.test(file.name)) throw new Error('صيغة xls القديمة غير مدعومة. احفظوا الملف من Excel بصيغة xlsx أو CSV.');
    return parseCsv(await file.text());
  }

  // ---------- rows -> guests ----------
  const KEYS = { name: /اسم|الضيف|name|guest/i, seats: /مقاعد|عدد|أشخاص|اشخاص|seats|count|pax/i, phone: /جوال|هاتف|موبايل|رقم|واتس|phone|mobile|whats/i, side: /جهة|طرف|side|family/i, table: /طاولة|table/i };
  function toGuests(rows) {
    rows = (rows || []).filter(r => r && r.some(x => String(x || '').trim()));
    if (!rows.length) return [];
    const head = rows[0].map(x => String(x || '').trim());
    const map = {}; let hasHead = false;
    head.forEach((h, i) => { for (const k in KEYS) if (map[k] === undefined && KEYS[k].test(h) && !(k === 'name' && /رقم|phone/i.test(h))) { map[k] = i; hasHead = true; break; } });
    if (!hasHead) Object.assign(map, { name: 0, seats: 1, phone: 2, side: 3, table: 4 });
    if (map.name === undefined) map.name = 0;
    const seen = new Set();
    return rows.slice(hasHead ? 1 : 0).map(r => {
      const g = k => map[k] === undefined ? '' : String(r[map[k]] || '').trim();
      return { name: g('name').slice(0, 80), seats: Math.min(20, Math.max(1, parseInt(g('seats').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))) || 2)), phone: g('phone').slice(0, 30), side: g('side').slice(0, 40), table: g('table').slice(0, 20) };
    }).filter(x => { if (!x.name || seen.has(x.name)) return false; seen.add(x.name); return true; });
  }

  const SAMPLE = '﻿الاسم,المقاعد,الجوال,الجهة,الطاولة\nعائلة أبو سمير,5,0790000000,أهل العريس,1\nخالة سعاد,2,,أهل العروس,3\n';
  return { read, parseCsv, toGuests, SAMPLE };
}));

;
/* Waad share card: a 1200×630 picture of the invitation (names, occasion, date, place) in the template's colours,
   drawn on a canvas in the browser. Used as the link preview (server mode) and as a picture the couple can send. */
(function () {
  'use strict';
  const W = 1200, H = 630;
  const loadImg = src => new Promise(res => { if (!src) return res(null); const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  function cover(ctx, img, x, y, w, h, pos) {
    const [px, py] = String(pos || '50% 50%').split(/\s+/).map(v => parseFloat(v) / 100 || .5);
    const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s;
    ctx.drawImage(img, x + (w - iw) * px, y + (h - ih) * py, iw, ih);
  }
  const dmy = s => { const [y, m, d] = String(s || '').split('-'); return y ? `${d} . ${m} . ${y}` : ''; };
  function fit(ctx, text, font, size, max) { let s = size; do { ctx.font = font.replace('{s}', s); if (ctx.measureText(text).width <= max) break; s -= 4; } while (s > 28); return s; }

  async function card(pl, tpl) {
    const d = pl.data || {}, p = tpl.p, C = window.WaadCore, TP = window.WaadTemplates;
    const occ = C ? C.OCC[C.occOf(d)] : { word: 'حفل زفاف', pair: true };
    const names = C ? C.namesOf(d, ' & ') : d.bride + ' & ' + d.groom;
    const ev = (d.events || []).find(e => e.rsvp) || (d.events || [])[0] || {};
    const fd = tpl.f.s || tpl.f.d, fb = tpl.f.b || 'Tajawal';
    try { await Promise.all([document.fonts.load(`96px "${fd}"`, names), document.fonts.load(`30px "${fb}"`, 'دعوة')]); } catch (e) {}
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
    const art = tpl.art, fl = TP && TP.flora ? TP.flora(tpl) : null;
    const photo = d.cover || (d.photos || [])[0];
    // left half: painting or photo; right half: the card text
    const bgSrc = art ? `img/art/${art.bg}.webp` : photo || '';
    const bg = await loadImg(bgSrc);
    if (bg) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 520, H); ctx.clip(); cover(ctx, bg, 0, 0, 520, H, art && art.pos);
      if (art && art.dim) { ctx.fillStyle = 'rgba(10,16,40,.45)'; ctx.fillRect(0, 0, 520, H); }
      ctx.restore();
      const g = ctx.createLinearGradient(380, 0, 560, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, p.bg); ctx.fillStyle = g; ctx.fillRect(380, 0, 180, H);
    } else {
      const g = ctx.createRadialGradient(270, 315, 20, 270, 315, 420); g.addColorStop(0, p.soft || p.card); g.addColorStop(1, p.bg); ctx.fillStyle = g; ctx.fillRect(0, 0, 560, H);
      // a seal with the initials
      const ini = C ? C.namesOf(d, ' ').split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join(' & ') : '';
      ctx.beginPath(); ctx.arc(270, 300, 150, 0, Math.PI * 2); ctx.fillStyle = p.card || p.bg; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = p.accent; ctx.stroke();
      ctx.beginPath(); ctx.arc(270, 300, 136, 0, Math.PI * 2); ctx.lineWidth = 1; ctx.stroke();
      try { await document.fonts.load('110px "' + fd + '"', ini); } catch (e) {}
      ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = p.accent; ctx.font = '92px "' + fd + '", serif'; ctx.fillText(ini, 270, 300);
    }
    if (fl) {
      const [a, b] = await Promise.all([loadImg(`img/art/${fl.top}.webp`), loadImg(`img/art/${fl.bottom}.webp`)]);
      if (a) ctx.drawImage(a, W - 200, -70, 230, 230 * a.height / a.width);
      if (b) { const h = 230 * b.height / b.width; ctx.drawImage(b, bg ? 470 : 20, H - h + 40, 230, h); }
    }
    // frame
    ctx.strokeStyle = p.accent; ctx.lineWidth = 2; ctx.strokeRect(560, 34, W - 600, H - 68);
    ctx.globalAlpha = .5; ctx.strokeRect(570, 44, W - 620, H - 88); ctx.globalAlpha = 1;
    const cx = 560 + (W - 600) / 2, max = W - 680;
    ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = p.accent; ctx.font = `600 30px "${fb}", sans-serif`; ctx.fillText('دعوة ' + occ.word, cx, 150);
    const s = fit(ctx, names, `{s}px "${fd}", serif`, 104, max);
    ctx.fillStyle = p.ink; ctx.font = `${s}px "${fd}", serif`; ctx.fillText(names, cx, 300);
    ctx.fillStyle = p.accent; ctx.fillRect(cx - 60, 392, 120, 2);
    ctx.fillStyle = p.ink; ctx.font = `600 36px "${fb}", sans-serif`; ctx.direction = 'ltr'; ctx.fillText(dmy(ev.date), cx, 450); ctx.direction = 'rtl';
    const place = [ev.venue, (ev.address || '').split(/[،,]/)[0]].filter(Boolean).join(' · ');
    if (place) { ctx.fillStyle = p.muted || p.ink; ctx.font = `28px "${fb}", sans-serif`; fit(ctx, place, `{s}px "${fb}", sans-serif`, 28, max); ctx.fillText(place, cx, 510); }
    ctx.globalAlpha = .55; ctx.fillStyle = p.ink; ctx.font = `20px "${fb}", sans-serif`; ctx.fillText('وعد', cx, 566); ctx.globalAlpha = 1;
    return cv;
  }
  const blob = cv => new Promise(r => cv.toBlob(r, 'image/jpeg', .88));
  // «فيديو لواتساب»: its code (js/video.js) comes only when it is asked for. o: { data, slug, live }
  async function video(o, b) {
    if (b) b.disabled = true;
    try { await window.WaadLoad.group('video'); await window.WaadVideo.open(o); } catch (e) { window.Waad.toast('تعذّر فتح الفيديو. تأكدوا من الاتصال.'); } finally { if (b) b.disabled = false; }
  }
  window.WaadShare = { video, card, blob };
})();

;
/* Waad couple dashboard: #/h/<slug>/<key>. Guests, personal links, WhatsApp, QR, replies, wishes. */
(function () {
  'use strict';
  const API = window.WaadAPI;
  let st = null, tab = 'sum', ctx = null;
  const MAXP = 7;

  function msgFor(d, g, link) {
    return `السلام عليكم${g ? ' ' + g.name : ''}،\nيسعدنا دعوتكم إلى ${WaadCore.OCC[WaadCore.occOf(d)].word} ${WaadCore.namesOf(d, ' و')}.\nتفاصيل الدعوة وتأكيد الحضور من هنا:\n${link}`;
  }
  function remindFor(d, g, link) {
    return `السلام عليكم ${g.name}، نتمنى تكونوا بخير.\nحابين نتأكد إذا رح تشرفونا في ${WaadCore.OCC[WaadCore.occOf(d)].word} ${WaadCore.namesOf(d, ' و')}. تأكيد الحضور من هنا:\n${link}`;
  }
  function csv(s) {
    const evs = (s.data.events || []).filter(e => e.rsvp), qs = s.data.questions || [];
    const head = ['الاسم', 'رابط الضيف', 'الرد', 'العدد', ...evs.map(e => e.name), ...qs.map(q => q.label), 'الطاولة', 'الرسالة', 'الوقت'];
    const rows = s.rsvps.map(r => { const g = s.guests.find(x => x.id === r.guestId); return [r.name, g ? g.name : 'الرابط العام', r.att === 'yes' ? 'حاضر' : 'معتذر', r.seats, ...evs.map(e => r.events[e.id] === 'yes' ? 'نعم' : 'لا'), ...qs.map(q => r.answers[q.id] || ''), g ? g.table : '', r.msg, r.at]; });
    // guests who did not reply yet
    s.guests.filter(g => !s.rsvps.some(r => r.guestId === g.id)).forEach(g => rows.push([g.name, g.name, 'لم يرد', '', ...evs.map(() => ''), ...qs.map(() => ''), g.table, '', '']));
    return '﻿' + [head, ...rows].map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  }

  async function page(app, slug, key, opts) {
    const W = window.Waad; const { esc, $, $$ } = W;
    ctx = { app, slug, key, opts: opts || {} };
    document.title = 'لوحة العروسين — وعد';
    try { st = await API.call('hostView', { slug, key }); if (st.data.occasion === 'reveal') document.title = 'لوحة الوالدين — وعد'; }
    catch (e) { app.innerHTML = `<div class="err-page"><div><h1>رابط اللوحة غير صالح</h1><p class="muted">اطلبوا الرابط الصحيح من فريق وعد.</p><a class="btn" href="#/">موقع وعد</a></div></div>`; return; }
    draw();
  }

  function draw() {
    const W = window.Waad; const { esc, $, $$ } = W; const { app, slug, key } = ctx;
    const s = st, d = s.data, S = s.stats;
    const pend = s.guests.filter(g => !s.rsvps.some(r => r.guestId === g.id));
    const embedded = ctx.opts.embedded;
    const tabs = [['sum', 'الملخص'], ['guests', 'الضيوف (' + s.guests.length + ')'], ['links', 'الروابط والإرسال'], ['replies', 'الردود (' + s.rsvps.length + ')'], ['wishes', 'التهاني (' + s.wishes.length + ')'], ['photos', 'الصور (' + (d.photos || []).length + ')']];
    let body = '';
    if (tab === 'sum') {
      const pct = S.invitedSeats ? Math.round(S.seats / S.invitedSeats * 100) : 0;
      body = `<div class="kpis"><div class="kpi"><b>${S.seats}</b><span>مقعد مؤكد</span></div><div class="kpi"><b>${S.yes}</b><span>رد بالحضور</span></div><div class="kpi"><b>${S.no}</b><span>اعتذار</span></div><div class="kpi"><b>${S.pending}</b><span>ضيف لم يرد</span></div><div class="kpi"><b>${S.opened}/${S.guests}</b><span>فتحوا الدعوة</span></div><div class="kpi"><b>${S.views}</b><span>مشاهدة</span></div></div>
        ${d.occasion === 'reveal' ? secret(s) : ''}
        <div class="panel"><h2>المقاعد</h2><p class="muted">${S.seats} مؤكد من ${S.invitedSeats} مقعد محجوز للضيوف المسجّلين</p><div class="bar"><i style="width:${Math.min(100, pct)}%"></i></div></div>
        ${(d.events || []).filter(e => e.rsvp).length > 1 ? `<div class="panel"><h2>حسب المناسبة</h2><table class="tbl"><thead><tr><th>المناسبة</th><th>حاضر</th><th>أشخاص</th></tr></thead><tbody>${d.events.filter(e => e.rsvp).map(e => { const y = s.rsvps.filter(r => r.events[e.id] === 'yes'); return `<tr><td>${esc(e.name)}</td><td>${y.length}</td><td>${y.reduce((a, r) => a + r.seats, 0)}</td></tr>`; }).join('')}</tbody></table></div>` : ''}
        <div class="panel"><h2>آخر الردود</h2>${s.rsvps.slice(-5).reverse().map(r => `<p>${r.att === 'yes' ? '✓' : '✗'} <b>${esc(r.name)}</b> ${r.att === 'yes' ? '· ' + r.seats + ' أشخاص' : 'اعتذر'} ${r.msg ? `<br><span class="muted">«${esc(r.msg)}»</span>` : ''}</p>`).join('') || '<p class="muted">ما في ردود بعد.</p>'}</div>`;
    } else if (tab === 'guests') {
      body = `<div class="panel"><h2>قائمة الضيوف</h2><p class="muted">كل ضيف يأخذ رابطاً خاصاً باسمه. «المقاعد» = الحد الأقصى الذي يستطيع تأكيده.</p>
        <div class="tblw"><table class="tbl" id="gt"><thead><tr><th>الاسم</th><th>المقاعد</th><th>الجهة</th><th>الطاولة</th><th>الجوال</th><th>فتح؟</th><th></th></tr></thead><tbody>
        ${s.guests.map(g => row(g)).join('')}</tbody></table></div>
        <div class="acts" style="margin-top:12px"><button class="btn sm" data-add>+ ضيف</button><button class="btn sm pri" data-save>حفظ القائمة</button></div></div>
        <div class="panel"><h2>استيراد من Excel</h2><p class="muted">ارفعوا ملف Excel (xlsx) أو CSV فيه أعمدة: الاسم، المقاعد، الجوال، الجهة، الطاولة. نتعرّف على الأعمدة من عناوينها، والأسماء المكررة تُتجاهل.</p><div class="acts"><label class="btn sm pri" style="cursor:pointer">اختيار ملف<input type="file" id="gFile" accept=".xlsx,.csv,.txt,text/csv" hidden></label><button class="btn sm ghost" data-gsample>تنزيل نموذج جاهز</button></div><p class="muted" id="gFileMsg" aria-live="polite" style="margin-top:10px"></p></div>
        <div class="panel"><h2>إضافة مجموعة دفعة واحدة</h2><p class="muted">سطر لكل ضيف: الاسم، عدد المقاعد، الجوال (الجوال اختياري). مثال: <code>عائلة أبو سمير، 5، 0790000000</code></p><textarea class="in" id="bulk" rows="5"></textarea><div style="margin-top:10px"><button class="btn sm" data-bulk>أضف للقائمة</button></div></div>`;
    } else if (tab === 'links') {
      const gen = W.shareLink(slug);
      body = `<div class="panel shp"><h2>صورة الدعوة للمشاركة</h2><p class="muted">صورة بأسمائكم وتاريخ ${esc(WaadCore.OCC[WaadCore.occOf(d)].word)} بألوان قالبكم. أرسلوها مع الرابط، أو انشروها في الحالة.${API.mode === 'server' ? ' وتظهر تلقائياً عند إرسال الرابط على واتساب.' : ''}</p><div class="shp-img" aria-live="polite"><span class="muted">جاري تجهيز الصورة…</span></div><div class="acts" style="margin-top:12px"><button class="btn sm pri" data-shdl disabled>تنزيل الصورة</button><button class="btn sm" data-shsend hidden>مشاركة</button>${API.mode === 'server' ? '<button class="btn sm ghost" data-shset disabled>تحديث صورة الرابط</button>' : ''}</div></div>
        <div class="panel"><h2>فيديو لواتساب</h2><p class="muted">فيديو قصير من دعوتكم، ترسلونه مع الرابط أو تضعونه في الحالة. يُصنع على جهازكم.</p><div class="acts"><button class="btn sm pri" data-video>فيديو لواتساب</button></div></div>
        ${reminders(s, slug)}
        <div class="panel"><h2>الرابط العام</h2><p class="muted">لأي شخص بدون اسم محدد. الحد ${esc(d.maxSeats || 6)} أشخاص للرد.</p><p dir="ltr" style="word-break:break-all"><a href="${esc(gen)}" target="_blank" rel="noopener">${esc(gen)}</a></p>
        <div class="acts"><button class="btn sm" data-copy="${esc(gen)}">نسخ</button><button class="btn sm" data-qr="${esc(gen)}" data-t="الدعوة العامة">QR</button><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msgFor(d, null, gen))}">مشاركة واتساب</a></div></div>
        ${pend.length ? `<div class="panel"><h2>تذكير من لم يرد (${pend.length})</h2><div class="tblw"><table class="tbl"><tbody>${pend.map(g => { const l = W.shareLink(slug, g.token); return `<tr><td>${esc(g.name)}</td><td class="muted">${g.views ? 'فتح الدعوة' : 'لم يفتحها'}</td><td><a class="btn sm" target="_blank" rel="noopener" href="${esc(g.phone ? W.waLink(g.phone, remindFor(d, g, l)) : 'https://wa.me/?text=' + encodeURIComponent(remindFor(d, g, l)))}">تذكير واتساب</a></td></tr>`; }).join('')}</tbody></table></div></div>` : ''}
        <div class="panel"><h2>روابط الضيوف</h2>${s.guests.length ? `<div class="tblw"><table class="tbl"><thead><tr><th>الضيف</th><th>المقاعد</th><th>الحالة</th><th></th></tr></thead><tbody>${s.guests.map(g => { const l = W.shareLink(slug, g.token); const r = s.rsvps.find(x => x.guestId === g.id); return `<tr><td>${esc(g.name)}</td><td>${g.seats}</td><td>${r ? (r.att === 'yes' ? `<span class="chip done">حاضر ${r.seats}</span>` : '<span class="chip cancelled">معتذر</span>') : g.views ? '<span class="chip in_progress">فتح الدعوة</span>' : '<span class="chip">لم يفتح</span>'}</td><td class="acts"><button class="btn sm ghost" data-copy="${esc(l)}">نسخ</button><button class="btn sm ghost" data-qr="${esc(l)}" data-t="${esc(g.name)}">QR</button><a class="btn sm" target="_blank" rel="noopener" href="${esc(g.phone ? W.waLink(g.phone, msgFor(d, g, l)) : 'https://wa.me/?text=' + encodeURIComponent(msgFor(d, g, l)))}">واتساب</a><a class="btn sm ghost" href="${esc(l)}" target="_blank" rel="noopener">فتح</a></td></tr>`; }).join('')}</tbody></table></div>` : '<p class="muted">أضيفوا الضيوف أولاً من تبويب «الضيوف».</p>'}</div>`;
    } else if (tab === 'replies') {
      const evs = (d.events || []).filter(e => e.rsvp), qs = d.questions || [];
      body = `<div class="panel"><div class="top"><h2 style="margin:0">الردود</h2><div class="acts"><button class="btn sm" data-csv>تنزيل Excel (CSV)</button><button class="btn sm ghost" data-csvcopy>نسخ</button></div></div>
        ${s.rsvps.length ? `<div class="tblw"><table class="tbl"><thead><tr><th>الاسم</th><th>الرد</th><th>العدد</th>${evs.length > 1 ? evs.map(e => `<th>${esc(e.name)}</th>`).join('') : ''}${qs.map(q => `<th>${esc(q.label)}</th>`).join('')}<th>الرسالة</th></tr></thead><tbody>${s.rsvps.slice().reverse().map(r => `<tr><td>${esc(r.name)}${r.guestId ? '' : ' <span class="chip">عام</span>'}</td><td>${r.att === 'yes' ? '<span class="chip done">حاضر</span>' : '<span class="chip cancelled">معتذر</span>'}</td><td>${r.seats}</td>${evs.length > 1 ? evs.map(e => `<td>${r.events[e.id] === 'yes' ? '✓' : '—'}</td>`).join('') : ''}${qs.map(q => `<td>${esc(r.answers[q.id] || '')}</td>`).join('')}<td>${esc(r.msg)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">ما في ردود بعد. أرسلوا الروابط من تبويب «الروابط».</p>'}</div>`;
    } else if (tab === 'photos') {
      const ph = d.photos || [], t0 = W.tplOf(d.template, d.overrides), TP = window.WaadTemplates;
      const n = Math.max(ph.length + (ph.length < MAXP ? 1 : 0), Math.min(MAXP, 4));
      const slot = i => {
        const u = ph[i], role = TP.photoRole(t0, i, d);
        if (u) return `<figure class="cz-slot"><b class="no">${i + 1}</b><img src="${esc(u)}" alt="صورة ${i + 1}: ${esc(role)}"><figcaption>${esc(role)}</figcaption>
          <div class="cz-pacts"><label class="cz-pbtn" title="بدّلوا هذه الصورة"><input type="file" accept="image/*" data-hrep="${i}" hidden>بدّل</label>${i > 0 ? `<button type="button" class="cz-pbtn" data-hmv="${i}:-1" aria-label="قدّموا الصورة ${i + 1}">→</button>` : ''}${i < ph.length - 1 ? `<button type="button" class="cz-pbtn" data-hmv="${i}:1" aria-label="أخّروا الصورة ${i + 1}">←</button>` : ''}<button type="button" class="cz-pbtn x" data-hrm="${i}" aria-label="حذف الصورة ${i + 1}">✕</button></div></figure>`;
        if (i === ph.length) return `<label class="cz-add cz-slot"><b class="no">${i + 1}</b><input type="file" accept="image/*" multiple data-hup hidden><span>+</span><small>${esc(role)}</small></label>`;
        return `<div class="cz-add cz-slot off"><b class="no">${i + 1}</b><small>${esc(role)}</small></div>`;
      };
      body = `<div class="panel"><h2>صور الدعوة</h2><p class="muted">حتى ${MAXP} صور، وكل خانة لها مكان في قالبكم. بدّلوا أي صورة أو رتّبوها بالأسهم، والتغيير يظهر للضيوف فوراً.</p>
        <div class="cz-photos" aria-live="polite">${Array.from({ length: n }, (_, i) => slot(i)).join('')}</div>
        <p class="note">نصغّر الصور على جهازكم قبل الرفع حتى تفتح الدعوة بسرعة. الأجمل صور عمودية واضحة.</p>
        <div class="acts" style="margin-top:12px"><a class="btn sm" href="${esc(W.inviteLink(slug))}" target="_blank" rel="noopener">شوفوا الدعوة بعد التعديل</a></div></div>`;
    } else if (tab === 'wishes') {
      body = `<div class="panel"><h2>التهاني</h2><p class="muted">التهنئة لا تظهر في الدعوة إلا بعد ما توافقون عليها.</p>${s.wishes.length ? s.wishes.slice().reverse().map(w => `<div class="rep"><b>${esc(w.name)}</b> ${w.approved ? '<span class="chip done">ظاهرة</span>' : '<span class="chip new">بانتظار موافقتكم</span>'}<p style="margin:6px 0">${esc(w.text)}</p><div class="acts"><button class="btn sm" data-wish="${esc(w.id)}" data-ap="${w.approved ? 0 : 1}">${w.approved ? 'إخفاء' : 'إظهار في الدعوة'}</button><button class="btn sm danger" data-wdel="${esc(w.id)}">حذف</button></div></div>`).join('') : '<p class="empty">ما في تهاني بعد.</p>'}</div>`;
    }
    app.innerHTML = `${embedded ? '' : `<header class="nav"><div class="wrap"><a class="logo" href="#/">${W.LOGO('#1E1C1A')}<span>وعد</span></a><span class="muted" style="margin-inline-start:auto">${d.occasion === 'reveal' ? 'لوحة الوالدين' : 'لوحة العروسين'}</span></div></header>`}
      <div class="${embedded ? '' : 'wrap'}" style="padding-block:24px 60px">
      ${API.mode === 'local' && !embedded ? '<div class="demo">نسخة تجريبية: البيانات محفوظة على هذا الجهاز فقط.</div>' : ''}
      <div class="top"><div><h1 style="margin:0">${esc(WaadCore.namesOf(d))}</h1><span class="muted">${s.status === 'live' ? '<span class="chip live">منشورة</span>' : '<span class="chip">مسودة</span>'} · ${esc(W.fmtDate((d.events[0] || {}).date))}</span></div>
      <div class="acts"><a class="btn sm" href="${esc(W.inviteLink(slug))}" target="_blank" rel="noopener">فتح الدعوة</a></div></div>
      <div class="tabs" role="tablist">${tabs.map(t => `<button role="tab" aria-selected="${tab === t[0]}" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div>
      <div role="tabpanel">${body}</div></div>`;
    bind();
    if (tab === 'links') sharePanel();
  }

  // the parents' switch: the answer is kept nowhere until one of these is pressed
  function secret(s) {
    const v = s.votes || { girl: 0, boy: 0 }, n = v.girl + v.boy, r = s.data.reveal || '', b = (k, t) => `<button type="button" class="btn sm${r === k ? ' pri' : ''}" data-rvl="${k}" aria-pressed="${r === k}">${t}</button>`;
    return `<div class="panel"><h2>كشف السر</h2><p class="muted">النتيجة غير محفوظة عندنا، ولا تظهر في الدعوة ولا في رابطها حتى تعلنوها هنا. بعد الإعلان تصير الدعوة نفسها بطاقة إعلان.</p><div class="acts" role="group" aria-label="النتيجة">${b('', 'لم نعلن بعد')}${b('girl', 'أعلنوا: بنت')}${b('boy', 'أعلنوا: ولد')}</div>
      <p style="margin:14px 0 0">توقعات الضيوف: <b>بنت ${v.girl}</b> · <b>ولد ${v.boy}</b></p>${n ? `<div class="bar" style="background:#9CC4EA"><i style="width:${Math.round(v.girl / n * 100)}%;background:#F2A7BC"></i></div>` : ''}</div>`;
  }
  // reminder before the day: a ready message for each guest who said yes, with date, time, place and map
  function reminders(s, slug) {
    const W = window.Waad, { esc } = W, d = s.data;
    const ev = (d.events || []).filter(e => e.date).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).find(e => new Date(e.date + 'T23:59') >= new Date()) || null;
    const yes = s.rsvps.filter(r => r.att === 'yes');
    if (!ev || !yes.length) return '';
    const days = Math.ceil((new Date(ev.date + 'T' + (ev.time || '19:00')) - new Date()) / 864e5);
    const when = days <= 0 ? 'اليوم' : days === 1 ? 'بكرا' : 'بعد ' + days + (days < 11 ? ' أيام' : ' يوماً');
    const x = window.WaadInvite.fmt(ev.date, ev.time, d.months);
    const msg = (name, link) => `السلام عليكم${name ? ' ' + name : ''}، نذكّركم بموعد ${ev.name} ${when} 🤍\n${x.day}، ${x.greg} · الساعة ${x.time}\n${[ev.venue, ev.address].filter(Boolean).join('، ')}${ev.map ? '\nالموقع: ' + ev.map : ''}\n${link ? 'تفاصيل الدعوة: ' + link + '\n' : ''}بانتظاركم!`;
    const rows = yes.map(r => { const g = s.guests.find(x => x.id === r.guestId); const t = msg(g ? g.name : r.name, W.shareLink(slug, g && g.token)); return `<tr><td>${esc(g ? g.name : r.name)}</td><td>${esc(r.seats)}</td><td class="acts">${g && g.phone ? `<a class="btn sm" target="_blank" rel="noopener" href="${esc(W.waLink(g.phone, t))}">تذكير واتساب</a>` : `<a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t)}">واتساب</a>`}</td></tr>`; }).join('');
    return `<div class="panel${days <= 3 ? ' hot' : ''}"><h2>تذكير المؤكدين بالموعد</h2><p class="muted">${esc(ev.name)} ${when}. رسالة جاهزة فيها التاريخ والساعة والمكان والخريطة، لكل من أكّد حضوره (${yes.length}). ${days > 3 ? 'أفضل وقت للإرسال قبل الموعد بيوم أو يومين.' : 'الآن وقت مناسب للإرسال.'}</p><div class="acts" style="margin-bottom:10px"><button class="btn sm" data-copy="${esc(msg('', W.shareLink(slug)))}">نسخ رسالة عامة (للمجموعات)</button></div><div class="tblw"><table class="tbl"><thead><tr><th>الضيف</th><th>العدد</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
  }
  async function sharePanel() {
    const W = window.Waad, box = document.querySelector('.shp-img'); if (!box || !window.WaadShare) return;
    try {
      const d = st.data, tpl = W.tplOf(d.template, d.overrides);
      const cv = await window.WaadShare.card({ data: d }, tpl), blob = await window.WaadShare.blob(cv);
      if (!document.body.contains(box)) return;
      box.innerHTML = ''; const im = new Image(); im.src = URL.createObjectURL(blob); im.alt = 'صورة الدعوة'; box.appendChild(im);
      const name = 'waad-' + ctx.slug + '.jpg', file = new File([blob], name, { type: 'image/jpeg' });
      const dl = document.querySelector('[data-shdl]'); dl.disabled = false; dl.onclick = () => W.download(name, blob, 'image/jpeg');
      const sh = document.querySelector('[data-shsend]'); if (navigator.canShare && navigator.canShare({ files: [file] })) { sh.hidden = false; sh.onclick = () => navigator.share({ files: [file], text: W.shareLink(ctx.slug) }).catch(() => {}); }
      const set = document.querySelector('[data-shset]');
      const upload = async quiet => { const rd = new FileReader(); const url = await new Promise(r => { rd.onload = () => r(rd.result); rd.readAsDataURL(blob); }); const up = await fetch('api/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, dataUrl: url, slug: ctx.slug, key: ctx.key }) }).then(r => r.json()); if (!up.url) throw new Error(up.error || 'تعذّر الرفع'); await API.call('hostSetShare', { slug: ctx.slug, key: ctx.key, url: up.url }); st.data.shareImg = up.url; if (!quiet) W.toast('صارت هذه الصورة تظهر مع رابط الدعوة'); };
      if (set) { set.disabled = false; set.onclick = () => upload(false).catch(e => W.toast(e.message)); if (!st.data.shareImg) upload(true).catch(() => {}); }
    } catch (e) { box.innerHTML = '<span class="muted">تعذّر تجهيز الصورة.</span>'; }
  }
  function row(g) {
    const { esc } = window.Waad; g = g || { id: '', name: '', seats: 2, side: '', table: '', phone: '', views: 0 };
    return `<tr data-id="${esc(g.id)}"><td><input class="in" data-k="name" value="${esc(g.name)}" aria-label="الاسم" style="min-width:150px"></td><td><input class="in" data-k="seats" type="number" min="1" max="20" value="${esc(g.seats)}" aria-label="المقاعد" style="width:70px"></td><td><input class="in" data-k="side" value="${esc(g.side)}" aria-label="الجهة" style="width:100px"></td><td><input class="in" data-k="table" value="${esc(g.table)}" aria-label="الطاولة" style="width:70px"></td><td><input class="in" data-k="phone" value="${esc(g.phone)}" dir="ltr" aria-label="الجوال" style="width:140px"></td><td>${g.views ? '✓' : '—'}</td><td><button class="btn sm danger" data-del aria-label="حذف">✕</button></td></tr>`;
  }
  function readGuests() {
    return [...document.querySelectorAll('#gt tbody tr')].map(tr => { const o = { id: tr.dataset.id || undefined }; tr.querySelectorAll('[data-k]').forEach(i => { o[i.dataset.k] = i.value; }); return o; });
  }
  async function saveGuests(list) {
    const W = window.Waad;
    try {
      const r = ctx.opts.adminId ? await API.call('adminGuests', { id: ctx.opts.adminId, guests: list }) : await API.call('hostSaveGuests', { slug: ctx.slug, key: ctx.key, guests: list });
      st = await API.call('hostView', { slug: ctx.slug, key: ctx.key }); W.toast('تم حفظ ' + r.guests.length + ' ضيف'); draw();
    } catch (e) { W.toast(e.message); }
  }

  function bind() {
    const W = window.Waad; const { $, $$ } = W; const app = ctx.app;
    $$('[data-tab]', app).forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; draw(); }));
    $$('[data-copy]', app).forEach(b => b.addEventListener('click', () => W.copy(b.dataset.copy)));
    $$('[data-qr]', app).forEach(b => b.addEventListener('click', () => W.showQr(b.dataset.qr, 'QR: ' + b.dataset.t)));
    const gt = $('#gt', app);
    if (gt) {
      gt.addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (b) b.closest('tr').remove(); });
      $('[data-add]', app).addEventListener('click', () => { gt.querySelector('tbody').insertAdjacentHTML('beforeend', row()); gt.querySelector('tbody tr:last-child input').focus(); });
      $('[data-save]', app).addEventListener('click', () => saveGuests(readGuests()));
      const gf = $('#gFile', app), gm = $('#gFileMsg', app);
      if (gf) gf.addEventListener('change', async () => {
        const f = gf.files[0]; if (!f) return; gm.textContent = 'جاري قراءة الملف…';
        try {
          const have = new Set(readGuests().map(g => g.name.trim()));
          const add = window.WaadImport.toGuests(await window.WaadImport.read(f)).filter(g => !have.has(g.name));
          if (!add.length) { gm.textContent = 'ما وجدنا أسماء جديدة في الملف.'; return; }
          const tb = gt.querySelector('tbody'); add.forEach(g => tb.insertAdjacentHTML('beforeend', row(Object.assign({ id: '', views: 0 }, g))));
          gm.textContent = 'أضفنا ' + add.length + (add.length > 2 && add.length < 11 ? ' ضيوف' : ' ضيفاً') + ' إلى القائمة. راجعوها ثم اضغطوا «حفظ القائمة».';
        } catch (e) { gm.textContent = e.message || 'تعذّرت قراءة الملف'; }
        gf.value = '';
      });
      const gs = $('[data-gsample]', app); if (gs) gs.addEventListener('click', () => W.download('waad-guests-template.csv', window.WaadImport.SAMPLE, 'text/csv'));
      $('[data-bulk]', app).addEventListener('click', () => {
        const lines = $('#bulk', app).value.split(/\n+/).map(l => l.trim()).filter(Boolean);
        if (!lines.length) { W.toast('اكتبوا سطراً واحداً على الأقل'); return; }
        const add = lines.map(l => { const p = l.split(/\s*[,،\t]\s*/); return { name: p[0], seats: parseInt(p[1]) || 2, phone: p[2] || '' }; });
        saveGuests(readGuests().concat(add));
      });
    }
    $$('[data-rvl]', app).forEach(b => b.addEventListener('click', async () => {
      const k = b.dataset.rvl; if (k === (st.data.reveal || '')) return;
      if (k && !confirm(`تعلنون الآن لكل من عنده الرابط: ${k === 'girl' ? 'بنت' : 'ولد'}؟`)) return;
      try { await API.call('hostReveal', { slug: ctx.slug, key: ctx.key, reveal: k }); st = await API.call('hostView', { slug: ctx.slug, key: ctx.key }); W.toast(k ? 'أُعلن السر، ألف مبروك!' : 'عاد السر سراً'); draw(); } catch (e) { W.toast(e.message); }
    }));
    const getCsv = () => csv(st);
    const vb = $('[data-video]', app); if (vb) vb.addEventListener('click', () => window.WaadShare.video({ data: st.data, slug: ctx.slug, live: st.status === 'live' }, vb));
    const c1 = $('[data-csv]', app); if (c1) c1.addEventListener('click', () => W.download('waad-' + ctx.slug + '-rsvps.csv', getCsv(), 'text/csv'));
    const c2 = $('[data-csvcopy]', app); if (c2) c2.addEventListener('click', () => W.copy(getCsv().replace('﻿', '')));
    // photos: every change is saved right away
    $$('[data-hmv]', app).forEach(b => b.addEventListener('click', () => { const ph = (st.data.photos || []).slice(), [i, dz] = b.dataset.hmv.split(':').map(Number), j = i + dz; if (ph[j] === undefined) return; [ph[i], ph[j]] = [ph[j], ph[i]]; savePhotos(ph, 'تم ترتيب الصور'); }));
    $$('[data-hrm]', app).forEach(b => b.addEventListener('click', () => { if (!confirm('حذف هذه الصورة من الدعوة؟')) return; const ph = (st.data.photos || []).slice(); ph.splice(+b.dataset.hrm, 1); savePhotos(ph, 'تم حذف الصورة'); }));
    $$('[data-hrep], [data-hup]', app).forEach(f => f.addEventListener('change', async () => {
      if (!f.files.length) return; const ph = (st.data.photos || []).slice();
      W.toast('جاري تجهيز الصورة…');
      try {
        if (f.dataset.hrep !== undefined) ph[+f.dataset.hrep] = await API.shrinkImage(f.files[0], 1400);
        else { const room = MAXP - ph.length; if (f.files.length > room) W.toast('أقصى عدد ' + MAXP + ' صور'); for (const x of [...f.files].slice(0, room)) ph.push(await API.shrinkImage(x, 1400)); }
      } catch (e) { W.toast(e.message); return; }
      savePhotos(ph, f.dataset.hrep !== undefined ? 'تم تبديل الصورة' : 'تمت إضافة الصور');
    }));
    $$('[data-wish]', app).forEach(b => b.addEventListener('click', () => wish(b.dataset.wish, b.dataset.ap === '1', false)));
    $$('[data-wdel]', app).forEach(b => b.addEventListener('click', () => { if (confirm('حذف هذه التهنئة؟')) wish(b.dataset.wdel, false, true); }));
  }
  async function savePhotos(ph, done) {
    const W = window.Waad;
    try {
      const r = await API.call('hostSetPhotos', { slug: ctx.slug, key: ctx.key, photos: ph });
      st.data.photos = r.photos; W.toast(done); draw();
    } catch (e) { W.toast(e.message || 'تعذّر حفظ الصور'); }
  }
  async function wish(id, approved, remove) {
    try {
      if (ctx.opts.adminId) await API.call('adminWish', { id: ctx.opts.adminId, wishId: id, approved, remove });
      else await API.call('hostWish', { slug: ctx.slug, key: ctx.key, id, approved, remove });
      st = await API.call('hostView', { slug: ctx.slug, key: ctx.key }); draw();
    } catch (e) { window.Waad.toast(e.message); }
  }

  window.WaadHost = { page, csv };
})();

;
/* Waad team dashboard: #/admin. Overview, invitations + editor, orders, template factory, settings. */
(function () {
  'use strict';
  const API = window.WaadAPI, TP = window.WaadTemplates, Core = window.WaadCore;
  let app, counts = { orders: 0 };

  // ---------- small utils ----------
  const get = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
  function set(o, p, v) { const ks = p.split('.'); let x = o; ks.slice(0, -1).forEach((k, i) => { if (x[k] == null || typeof x[k] !== 'object') x[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; x = x[k]; }); x[ks[ks.length - 1]] = v; }
  const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
  function hsl(hex) { const m = /^#?(..)(..)(..)/.exec(hex); let [r, g, b] = [1, 2, 3].map(i => parseInt(m[i], 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s * 100, l * 100]; }
  function hex(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase(); }
  // palette that matches one accent colour
  function harmony(accent, dark) {
    const [h, s] = hsl(accent);
    return dark ? { bg: hex(h, Math.min(s, 45), 12), card: hex(h, Math.min(s, 40), 17), ink: hex(h, 30, 92), soft: hex(h, Math.min(s, 35), 24), muted: hex(h, 15, 72), accent }
      : { bg: hex(h, Math.min(s, 40), 95), card: hex(h, 60, 99), ink: hex(h, Math.min(s, 45), 15), soft: hex(h, Math.min(s, 45), 87), muted: hex(h, 15, 38), accent };
  }

  function shell(cur, inner) {
    const W = window.Waad;
    const links = [['', 'نظرة عامة'], ['invites', 'الدعوات'], ['orders', 'الطلبات', counts.orders], ['factory', 'مصنع القوالب'], ['templates', 'إدارة القوالب'], ['site', 'محتوى الموقع'], ['settings', 'الإعدادات']];
    app.innerHTML = `<div class="dash"><aside class="side"><a class="logo" href="#/">${W.LOGO('#F4EFE6')}<span>وعد</span></a>
      ${links.map(l => `<a class="t" href="#/admin${l[0] ? '/' + l[0] : ''}"${cur === l[0] ? ' aria-current="page"' : ''}><span>${l[1]}</span>${l[2] ? `<span class="cnt">${l[2]}</span>` : ''}</a>`).join('')}
      <div class="foot">${API.mode === 'local' ? 'وضع تجريبي: البيانات في هذا المتصفح' : '<a href="#" data-logout style="color:#D8CFC1">تسجيل الخروج</a>'}</div></aside>
      <main class="main">${API.mode === 'local' ? '<div class="demo">وضع تجريبي بدون خادم. البيانات محفوظة في هذا المتصفح فقط. لتشغيل المنصة الحقيقية: <code>node server.js</code></div>' : ''}${inner}</main></div>`;
    const lo = window.Waad.$('[data-logout]'); if (lo) lo.addEventListener('click', async e => { e.preventDefault(); await API.logout(); location.hash = '#/'; });
  }

  async function page(root, parts, q) {
    app = root; document.title = 'لوحة تحكم وعد';
    const W = window.Waad;
    if (!API.admin) return login();
    try { const o = await API.call('listOrders', {}); counts.orders = o.filter(x => x.status === 'new').length; }
    catch (e) { if (e.status === 401) return login(); }
    const [a, b] = parts;
    if (a === 'invites') return invites();
    if (a === 'edit') return editor(b);
    if (a === 'guests') return guests(b);
    if (a === 'orders') return orders();
    if (a === 'factory') return factory(b);
    if (a === 'cards') return location.replace('#/admin/templates');   // its old address
    if (a === 'templates') return window.WaadAdminTemplates.page(shell, contrastReport);
    if (a === 'settings') return settingsPage();
    if (a === 'site') return siteEditor();
    return overview();
  }

  function login() {
    const W = window.Waad;
    app.innerHTML = `<div class="login"><form class="form" novalidate><div style="width:70px;margin-bottom:10px">${W.LOGO('#1E1C1A')}</div><h1 style="font-size:28px">دخول فريق وعد</h1><label class="fl" for="pw">كلمة المرور</label><input class="in" id="pw" type="password" autocomplete="current-password" required><p class="note">كلمة المرور موجودة في الملف data/config.json على الخادم.</p><div class="err" role="alert"></div><button class="btn pri" style="width:100%">دخول</button></form></div>`;
    W.$('form').addEventListener('submit', async e => { e.preventDefault(); try { await API.login(W.$('#pw').value); W.route(); } catch (x) { W.$('.err').textContent = x.message; } });
    W.$('#pw').focus();
  }

  // ---------- overview ----------
  async function overview() {
    const W = window.Waad; const { esc } = W;
    const [s, inv, ord] = await Promise.all([API.call('summary', {}), API.call('listInvites', {}), API.call('listOrders', {})]);
    shell('', `<div class="top"><h1>نظرة عامة</h1><div class="acts"><a class="btn pri" href="#/admin/edit/new">+ دعوة جديدة</a><a class="btn" href="#/admin/factory/new">+ قالب جديد</a></div></div>
      <div class="kpis"><div class="kpi"><b>${s.ordersNew}</b><span>طلب جديد</span></div><div class="kpi"><b>${s.live}/${s.invites}</b><span>دعوة منشورة</span></div><div class="kpi"><b>${s.rsvps}</b><span>رد من الضيوف</span></div><div class="kpi"><b>${s.seats}</b><span>مقعد مؤكد</span></div><div class="kpi"><b>${s.views}</b><span>مشاهدة للدعوات</span></div><div class="kpi"><b>${esc(s.currency)}${s.revenue}</b><span>من الطلبات المنجزة</span></div></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">
      <div class="panel"><div class="top"><h2 style="margin:0">أحدث الطلبات</h2><a href="#/admin/orders">الكل</a></div>${ord.slice(0, 5).map(o => `<p><span class="chip ${o.status}">${stLabel(o.status)}</span> <b>${esc(o.names)}</b> <span class="muted">· ${esc(W.fmtDate(o.date))} · ${esc(o.template)}</span></p>`).join('') || '<p class="muted">لا طلبات.</p>'}</div>
      <div class="panel"><div class="top"><h2 style="margin:0">الدعوات</h2><a href="#/admin/invites">الكل</a></div>${inv.slice(0, 5).map(i => `<p><span class="chip ${i.status === 'live' ? 'live' : ''}">${i.status === 'live' ? 'منشورة' : 'مسودة'}</span> <a href="#/admin/edit/${esc(i.id)}"><b>${esc(i.names)}</b></a> <span class="muted">· ${i.stats.seats} مقعد · ${i.stats.views} مشاهدة</span></p>`).join('') || '<p class="muted">لا دعوات.</p>'}</div></div>`);
  }
  const stLabel = s => ({ new: 'جديد', in_progress: 'قيد العمل', done: 'منجز', cancelled: 'ملغى' }[s] || s);

  // ---------- invitations ----------
  async function invites() {
    const W = window.Waad; const { esc, $$ } = W;
    const list = await API.call('listInvites', {});
    shell('invites', `<div class="top"><h1>الدعوات</h1><a class="btn pri" href="#/admin/edit/new">+ دعوة جديدة</a></div>
      <div class="panel tblw">${list.length ? `<table class="tbl"><thead><tr><th>العروسان</th><th>القالب</th><th>التاريخ</th><th>الحالة</th><th>الضيوف</th><th>مؤكد</th><th>مشاهدات</th><th></th></tr></thead><tbody>
      ${list.map(i => `<tr><td><b>${esc(i.names)}</b><br><span class="muted" dir="ltr" style="font-size:13px">/${esc(i.slug)}</span></td><td>${esc((W.allTemplates().find(t => t.id === i.template) || {}).name || i.template)}</td><td>${esc(W.fmtDate(i.date))}</td><td><span class="chip ${i.status === 'live' ? 'live' : ''}">${i.status === 'live' ? 'منشورة' : 'مسودة'}</span></td><td>${i.stats.guests}</td><td>${i.stats.seats}</td><td>${i.stats.views}</td>
      <td class="acts"><a class="btn sm pri" href="#/admin/edit/${esc(i.id)}">تعديل</a><a class="btn sm" href="#/admin/guests/${esc(i.id)}">الضيوف</a><a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(W.inviteLink(i.slug))}">فتح</a><button class="btn sm ghost" data-host="${esc(W.hostLink(i.slug, i.hostKey))}">رابط العروسين</button><button class="btn sm ghost" data-video="${esc(i.id)}">فيديو لواتساب</button><button class="btn sm ghost" data-dup="${esc(i.id)}">نسخ</button><button class="btn sm danger" data-rm="${esc(i.id)}" data-n="${esc(i.names)}">حذف</button></td></tr>`).join('')}</tbody></table>` : '<p class="empty">لا دعوات بعد.</p>'}</div>`);
    $$('[data-host]').forEach(b => b.addEventListener('click', () => W.copy(b.dataset.host)));
    $$('[data-video]').forEach(b => b.addEventListener('click', async () => { try { const x = await API.call('adminInviteFull', { id: b.dataset.video }); await window.WaadShare.video({ data: x.data, slug: x.slug, live: x.status === 'live' }, b); } catch (e) { W.toast(e.message); } }));
    $$('[data-dup]').forEach(b => b.addEventListener('click', async () => { await API.call('duplicateInvite', { id: b.dataset.dup }); W.toast('تم إنشاء نسخة'); invites(); }));
    $$('[data-rm]').forEach(b => b.addEventListener('click', async () => { if (!confirm('حذف دعوة ' + b.dataset.n + ' مع كل ضيوفها وردودها؟ لا يمكن التراجع.')) return; await API.call('deleteInvite', { id: b.dataset.rm }); W.toast('تم الحذف'); invites(); }));
  }

  async function guests(id) {
    const W = window.Waad;
    const inv = await API.call('adminInviteFull', { id });
    shell('invites', `<div class="top"><a href="#/admin/invites">← الدعوات</a><a class="btn sm" href="#/admin/edit/${W.esc(id)}">تعديل الدعوة</a></div><div id="hostBox"></div>`);
    window.WaadHost.page(W.$('#hostBox'), inv.slug, inv.hostKey, { embedded: true, adminId: id });
  }

  // ---------- design controls (shared by editor and factory) ----------
  function designControls(prefix, tpl, ov) {
    const { esc } = window.Waad;
    const col = (k, l) => `<label>${l}<input type="color" data-p="${prefix}.p.${k}" value="${esc((ov.p && ov.p[k]) || tpl.p[k] || '#000000')}"></label>`;
    const sel = (k, opts, l) => `<div><label class="fl">${l}</label><select class="in" data-p="${prefix}.${k}">${Object.entries(opts).map(([v, n]) => `<option value="${esc(v)}"${(ov[k] || tpl[k]) === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`;
    const fsel = (k, list, l) => `<div><label class="fl">${l}</label><select class="in" data-p="${prefix}.f.${k}">${list.map(v => `<option${((ov.f && ov.f[k]) || tpl.f[k]) === v ? ' selected' : ''} style="font-family:'${esc(v)}'">${esc(v)}</option>`).join('')}</select></div>`;
    return `<div class="sw">${col('bg', 'الخلفية')}${col('card', 'البطاقات')}${col('ink', 'النص')}${col('accent', 'اللون المميز')}${col('soft', 'اللون الهادئ')}${col('muted', 'النص الثانوي')}</div>
      <div class="acts" style="margin-top:10px"><button type="button" class="btn sm" data-harm="light">ألوان متناسقة (فاتح)</button><button type="button" class="btn sm" data-harm="dark">ألوان متناسقة (داكن)</button><button type="button" class="btn sm ghost" data-reset>رجوع لألوان القالب</button></div>
      <div data-contrast></div>
      <div class="row">${fsel('d', TP.FONTS_D, 'خط العناوين')}${fsel('b', TP.FONTS_B, 'خط النص')}</div>
      <div class="row">${sel('opening', TP.OPENINGS, 'الافتتاح')}${sel('ambient', TP.AMBIENTS, 'الحركة')}</div>
      <div class="row">${sel('density', { low: 'خفيفة', mid: 'متوسطة', high: 'كثيفة' }, 'كثافة الحركة')}${sel('orn', TP.ORNS, 'الزخرفة')}</div>
      <div class="row">${sel('layout', TP.LAYOUTS, 'تصميم الصفحة')}${sel('hero', TP.HEROS, 'شكل الواجهة (الكلاسيكي)')}</div>
      <div class="row">${fsel('s', TP.FONTS_S, 'خط الأسماء والعناوين المزخرفة')}<div>${TP.hasCards(tpl) ? `<label class="fl">العدّ والمناسبات</label><select class="in" data-p="${prefix}.boxed"><option value="">بدون كارد</option><option value="1"${(ov.boxed === undefined ? tpl.boxed : ov.boxed) ? ' selected' : ''}>بكارد</option></select>` : ''}</div></div>`;
  }
  function contrastReport(box, t) {
    const c = TP.contrast;
    const checks = [['النص على الخلفية', c(t.p.ink, t.p.bg), 4.5], ['النص على البطاقات', c(t.p.ink, t.p.card), 4.5], ['النص الثانوي', c(t.p.muted || t.p.ink, t.p.bg), 4.5], ['اللون المميز على الخلفية', c(t.p.accent, t.p.bg), 3]];
    const bad = checks.filter(x => x[1] < x[2]);
    box.innerHTML = bad.length ? `<div class="warn">وضوح ضعيف: ${bad.map(x => `${x[0]} (${x[1].toFixed(1)} من ${x[2]})`).join('، ')}. غيّروا اللون حتى يقرأ الضيوف بسهولة.</div>` : `<div class="okk">الألوان واضحة للقراءة (فحص التباين WCAG).</div>`;
  }

  // ---------- invitation editor ----------
  async function editor(id) {
    const W = window.Waad; const { esc, $, $$ } = W;
    let inv;
    if (id === 'new' || !id) { const r = await API.call('saveInvite', { data: Core.blankInvite('garden') }); location.replace('#/admin/edit/' + r.id); return; }
    try { inv = await API.call('getInvite', { id }); } catch (e) { shell('invites', '<p class="empty">الدعوة غير موجودة.</p>'); return; }
    const cur = inv.data; cur.overrides = cur.overrides || {};
    await loadAllTemplates();
    const tplList = TP.list.map(t => [t.id, t.name]).concat(allCustom.map(c => [c.id, c.name + ' (مخصص)']));
    const txt = (p, l, o) => `<label class="fl" for="f_${p}">${l}</label><input class="in" id="f_${p}" data-p="${p}" value="${esc(get(cur, p) || '')}"${o || ''}>`;
    const area = (p, l) => `<label class="fl" for="f_${p}">${l}</label><textarea class="in" id="f_${p}" data-p="${p}">${esc(get(cur, p) || '')}</textarea>`;
    const chk = (p, l) => `<label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" data-p="${p}"${get(cur, p) ? ' checked' : ''}> ${l}</label>`;

    function reps() {
      return {
        events: (cur.events || []).map((e, i) => `<div class="rep"><button type="button" class="btn sm danger x" data-rmv="events.${i}" aria-label="حذف">✕</button>${txt(`events.${i}.name`, 'اسم المناسبة')}<div class="row"><div>${txt(`events.${i}.date`, 'التاريخ', ' type="date"')}</div><div>${txt(`events.${i}.time`, 'الوقت', ' type="time"')}</div></div>${txt(`events.${i}.venue`, 'المكان')}${txt(`events.${i}.address`, 'العنوان')}${txt(`events.${i}.map`, 'رابط الخريطة', ' dir="ltr"')}${chk(`events.${i}.rsvp`, 'يحتاج تأكيد حضور')}</div>`).join(''),
        schedule: (cur.schedule || []).map((s, i) => `<div class="rep"><button type="button" class="btn sm danger x" data-rmv="schedule.${i}" aria-label="حذف">✕</button><div class="row"><div>${txt(`schedule.${i}.time`, 'الوقت', ' type="time"')}</div><div>${txt(`schedule.${i}.text`, 'الفقرة')}</div></div></div>`).join(''),
        faq: (cur.faq || []).map((f, i) => `<div class="rep"><button type="button" class="btn sm danger x" data-rmv="faq.${i}" aria-label="حذف">✕</button>${txt(`faq.${i}.q`, 'السؤال')}${area(`faq.${i}.a`, 'الجواب')}</div>`).join(''),
        questions: (cur.questions || []).map((q, i) => `<div class="rep"><button type="button" class="btn sm danger x" data-rmv="questions.${i}" aria-label="حذف">✕</button>${txt(`questions.${i}.label`, 'السؤال')}</div>`).join(''),
        colors: (cur.dress.colors || []).map((c, i) => `<span style="display:inline-flex;gap:4px;align-items:center;margin:4px"><input type="color" data-p="dress.colors.${i}" value="${esc(c)}" aria-label="لون ${i + 1}"><button type="button" class="btn sm ghost" data-rmv="dress.colors.${i}" aria-label="حذف اللون">✕</button></span>`).join(''),
        photos: (cur.photos || []).map((u, i) => `<span style="display:inline-block;position:relative;margin:4px"><img src="${esc(u)}" alt="" style="width:74px;height:74px;object-fit:cover;border-radius:10px"><button type="button" class="btn sm danger" style="position:absolute;top:-6px;left:-6px;min-height:26px;padding:0 8px" data-rmv="photos.${i}" aria-label="حذف الصورة">✕</button></span>`).join('')
      };
    }
    function form() {
      const R = reps(); const t = W.tplOf(cur.template);
      const occ = Core.occOf(cur), pair = Core.OCC[occ].pair;
      return `<details open><summary>الأساسيات</summary><div><label class="fl">نوع المناسبة</label><select class="in" data-p="occasion">${Object.entries(Core.OCC).map(([k, o]) => `<option value="${k}"${occ === k ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select><p class="note">تغيير النوع يبدّل النصوص والبرنامج الجاهزة، ويبقي ما كتبتموه بأنفسكم.</p>${pair ? `<div class="row"><div>${txt('bride', occ === 'wedding' ? 'اسم العروس' : occ === 'reveal' ? 'اسم الأم' : 'الاسم الأول')}</div><div>${txt('groom', occ === 'wedding' ? 'اسم العريس' : occ === 'reveal' ? 'اسم الأب' : 'الاسم الثاني')}</div></div>` : txt('bride', occ === 'baby' ? 'اسم المولود' : occ === 'project' ? 'اسم الطالب/ة أو الفريق' : 'اسم الخرّيج/ة')}${occ === 'project' ? `<label class="fl">التخصّص (يحدّد المجسّم)</label><select class="in" data-p="project.major">${Object.entries(Core.MAJORS).map(([k, x]) => `<option value="${k}"${get(cur, 'project.major') === k ? ' selected' : ''}>${esc(x.label)}</option>`).join('')}</select>${txt('project.title', 'عنوان المشروع')}${txt('project.uni', 'الكلية أو الجامعة')}${area('project.summary', 'ملخّص المشروع')}${area('project.team', 'أعضاء الفريق (كل اسم بسطر)')}${txt('project.supervisor', 'المشرف')}${area('project.committee', 'لجنة المناقشة (كل اسم بسطر)')}${txt('project.idea', 'مرحلة الفكرة')}${txt('project.research', 'مرحلة البحث')}${txt('project.build', 'مرحلة التنفيذ')}${txt('project.result', 'مرحلة النتيجة')}` : ''}${txt('hosts', 'الداعون')}${txt('intro', 'جملة الدعوة')}${area('welcome', 'كلمة الترحيب')}${txt('verse', 'الآية أو العبارة')}${chk('showVerse', 'إظهار الآية')}<label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" data-p="showFlora"${get(cur, 'showFlora') !== false ? ' checked' : ''}> إظهار الزهور المرسومة</label>${area('story', 'حكايتنا: كيف تعارفتما (اختياري)')}${txt('closing', 'جملة الختام')}
          <p class="note" style="margin-top:14px">للتصميم الفاخر التحريري:</p><div class="row"><div>${txt('headline', 'العنوان الكبير', ' placeholder="ندعوكم لحضور حفل زفافنا"')}</div><div>${txt('greeting', 'التحية', ' placeholder="أحبّاءنا الأعزاء"')}</div></div>${txt('city', 'المدينة (أعلى الدعوة)', ' placeholder="عمّان"')}
          <div class="row"><div><label class="fl">رابط الدعوة</label><input class="in" id="slugIn" dir="ltr" value="${esc(inv.slug)}"></div><div><label class="fl">أسماء الأشهر</label><select class="in" data-p="months"><option value="levant"${cur.months !== 'gulf' ? ' selected' : ''}>أيار، حزيران (شامي)</option><option value="gulf"${cur.months === 'gulf' ? ' selected' : ''}>مايو، يونيو</option></select></div></div></div></details>
        <details open><summary>التصميم</summary><div><label class="fl">القالب</label><select class="in" data-p="template">${tplList.map(([v, n]) => `<option value="${esc(v)}"${cur.template === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select><p class="note">التخصيص تحت يغيّر هذه الدعوة فقط.</p>${designControls('overrides', t, cur.overrides)}</div></details>
        <details><summary>النسخة الإنجليزية</summary><div><p class="note">عند التفعيل يظهر للضيف زر «EN» داخل الدعوة. النصوص الثابتة تُترجم تلقائياً، واكتبوا هنا نصوصكم بالإنجليزي (الحقل الفارغ يبقى كما هو).</p>${chk('en.on', 'تفعيل زر الإنجليزية')}<div class="row"><div>${txt('en.bride', 'الاسم الأول بالإنجليزي', ' dir="ltr" placeholder="Leen"')}</div><div>${txt('en.groom', 'الاسم الثاني بالإنجليزي', ' dir="ltr" placeholder="Karim"')}</div></div>${txt('en.hosts', 'الداعون', ' dir="ltr" placeholder="The Husseini and Khatib families"')}${txt('en.intro', 'جملة الدعوة', ' dir="ltr" placeholder="invite you to celebrate our wedding"')}${area('en.welcome', 'كلمة الترحيب')}${txt('en.headline', 'العنوان الكبير (التصميم الفاخر)', ' dir="ltr"')}${area('en.story', 'حكايتنا')}${txt('en.closing', 'الختام', ' dir="ltr"')}${Core.occOf(cur) === 'project' ? [['title', 'عنوان المشروع'], ['uni', 'الكلية'], ['supervisor', 'المشرف'], ['idea', 'الفكرة'], ['research', 'البحث'], ['build', 'التنفيذ'], ['result', 'النتيجة']].map(([k, l]) => txt('en.project.' + k, l, ' dir="ltr"')).join('') + area('en.project.summary', 'ملخّص المشروع') + area('en.project.team', 'أعضاء الفريق') + area('en.project.committee', 'لجنة المناقشة') : ''}${(cur.events || []).map((e, i) => `<div class="row"><div>${txt('en.events.' + i + '.name', esc(e.name || 'مناسبة') + ': الاسم', ' dir="ltr"')}</div><div>${txt('en.events.' + i + '.venue', 'المكان', ' dir="ltr"')}</div></div>${txt('en.events.' + i + '.address', 'العنوان', ' dir="ltr"')}`).join('')}${(cur.faq || []).map((f, i) => `<div class="row"><div>${txt('en.faq.' + i + '.q', esc(f.q || 'سؤال') + ': السؤال', ' dir="ltr"')}</div><div>${txt('en.faq.' + i + '.a', 'الجواب', ' dir="ltr"')}</div></div>`).join('')}${(cur.schedule || []).map((s, i) => txt('en.schedule.' + i, esc(s.time) + ' · ' + esc(s.text), ' dir="ltr"')).join('')}${txt('en.dress', 'ملاحظة اللباس', ' dir="ltr"')}<div class="row"><div>${txt('en.dressMen', 'لباس الرجال', ' dir="ltr"')}</div><div>${txt('en.dressWomen', 'لباس السيدات', ' dir="ltr"')}</div></div>${txt('en.contact', 'اسم المنسّق', ' dir="ltr"')}${(cur.questions || []).map((q, i) => txt('en.questions.' + i, 'سؤال: ' + esc(q.label), ' dir="ltr"')).join('')}</div></details>
        <details><summary>الأقسام وترتيبها</summary><div><p class="note">رتّبوا أقسام الدعوة، أخفوا ما لا تحتاجونه، غيّروا العناوين، أو أضيفوا أقساماً بنص وصور.</p>${sectionsHtml(TP.sectionOrder(cur, W.tplOf(cur.template)))}</div></details>
        <details><summary>المناسبات (${(cur.events || []).length})</summary><div>${R.events}<button type="button" class="btn sm" data-addr="events" style="margin-top:10px">+ مناسبة</button></div></details>
        <details><summary>أسئلة الضيوف (${(cur.faq || []).length})</summary><div><p class="note">تظهر في الدعوة قسماً قابلاً للفتح، قبل تأكيد الحضور.</p>${R.faq}<button type="button" class="btn sm" data-addr="faq" style="margin-top:10px">+ سؤال</button></div></details>
        <details><summary>برنامج الحفل</summary><div>${R.schedule}<button type="button" class="btn sm" data-addr="schedule" style="margin-top:10px">+ فقرة</button></div></details>
        <details><summary>اللباس</summary><div>${area('dress.text', 'ملاحظة اللباس')}<div class="row"><div>${area('dress.men', 'لباس الرجال')}</div><div>${area('dress.women', 'لباس السيدات')}</div></div><label class="fl">ألوان الحفل</label><div>${R.colors}<button type="button" class="btn sm" data-addr="dress.colors">+ لون</button></div></div></details>
        <details><summary>تأكيد الحضور والأسئلة</summary><div><div class="row"><div>${txt('rsvpDeadline', 'آخر موعد للرد', ' type="date"')}</div><div>${txt('maxSeats', 'أقصى عدد على الرابط العام', ' type="number" min="1" max="20"')}</div></div>${R.questions}<button type="button" class="btn sm" data-addr="questions" style="margin-top:10px">+ سؤال</button></div></details>
        <details><summary>الصور والموسيقى</summary><div><label class="fl">صور (حتى 7)</label><p class="note">الصورة الأولى غلاف الدعوة، والثانية والخامسة بين الأقسام، والثالثة والرابعة بجانب ملاحظة اللباس.</p><div>${R.photos}</div><input type="file" accept="image/*" multiple data-up="photos" class="in" style="margin-top:8px"><label class="fl">موسيقى</label>${cur.music ? `<audio controls src="${esc(cur.music)}" style="width:100%"></audio><button type="button" class="btn sm danger" data-nomusic>إزالة الموسيقى</button>` : ''}<input type="file" accept="audio/*" data-up="music" class="in" style="margin-top:8px"><p class="note">استعملوا موسيقى تملكون حق استخدامها.</p></div></details>
        <details><summary>التواصل والخصوصية</summary><div><div class="row"><div>${txt('contact.name', 'اسم للتواصل')}</div><div>${txt('contact.phone', 'رقم للتواصل', ' dir="ltr"')}</div></div>${txt('pin', 'رمز لفتح الدعوة (اختياري)', ' inputmode="numeric" autocomplete="off"')}${chk('wishesOn', 'تفعيل حائط التهاني')}${chk('mapEmbed', 'عرض خريطة Google داخل الدعوة (تأكدوا أن العنوان دقيق)')}</div></details>`;
    }

    shell('invites', `<div class="top"><div><a href="#/admin/invites">← الدعوات</a><h1 style="margin:4px 0 0">${esc(WaadCore.namesOf(cur))}</h1></div>
      <div class="acts"><span class="chip ${inv.status === 'live' ? 'live' : ''}" id="stChip">${inv.status === 'live' ? 'منشورة' : 'مسودة'}</span><button class="btn sm" data-save>حفظ</button><button class="btn sm pri" data-pub>${inv.status === 'live' ? 'إخفاء' : 'حفظ ونشر'}</button><a class="btn sm ghost" href="#/admin/guests/${esc(inv.id)}">الضيوف</a><button class="btn sm ghost" data-links>الروابط</button><button class="btn sm ghost" data-video>فيديو لواتساب</button></div></div>
      <div class="ed"><div id="edForm">${form()}</div><div class="pv"><div id="pvPhone"></div><div class="acts"><button class="btn sm" data-replay>إعادة الافتتاح</button></div><p class="note">المعاينة تتحدث وأنتم تكتبون.</p></div></div>`);

    const P = W.phone($('#pvPhone'));
    let dirty = false;
    const preview = (withOpening) => { const t = W.tplOf(cur.template, cur.overrides); const pl = W.samplePayload(cur.template); pl.data = JSON.parse(JSON.stringify(cur)); pl.slug = inv.slug; P.show(pl, t, { skipOpening: !withOpening }); contrastReport($('[data-contrast]'), t); };
    const later = debounce(() => preview(false), 450);
    const redraw = () => { const open = $$('#edForm details').map(d => d.open); $('#edForm').innerHTML = form(); $$('#edForm details').forEach((d, i) => { d.open = open[i] !== undefined ? open[i] : d.open; }); preview(false); };
    const ed = $('#edForm');
    bindSections(ed, cur, () => W.tplOf(cur.template), () => { dirty = true; later(); }, redraw);
    ed.addEventListener('input', e => {
      const i = e.target; if (!i.dataset.p) return;
      if (i.dataset.p === 'project.major') { Core.setMajor(cur, i.value); dirty = true; redraw(); return; }
      if (i.dataset.p === 'occasion') { Core.applyOccasion(cur, i.value); dirty = true; redraw(); return; }
      let v = i.type === 'checkbox' ? i.checked : i.value;
      if (i.dataset.p === 'maxSeats') v = parseInt(v) || 6;
      set(cur, i.dataset.p, v); dirty = true;
      if (i.dataset.p === 'template') {
        cur.overrides = {};
        const nt = W.tplOf(cur.template);
        if ((nt.defaults || nt.sections) && confirm('هذا القالب فيه نصوص وصور وأقسام جاهزة. تطبيقها على هذه الدعوة؟')) TP.applyDefaults(cur, nt);
        redraw(); return;
      }
      later();
    });
    ed.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.rmv) { const ks = b.dataset.rmv.split('.'); const idx = +ks.pop(); get(cur, ks.join('.')).splice(idx, 1); dirty = true; redraw(); }
      else if (b.dataset.addr) {
        const k = b.dataset.addr, arr = get(cur, k) || (set(cur, k, []), get(cur, k));
        if (k === 'events') arr.push({ id: 'e' + Core.uid(4), name: 'مناسبة جديدة', date: (cur.events[0] || {}).date || '2027-01-01', time: '19:00', venue: '', address: '', map: '', rsvp: true });
        if (k === 'schedule') arr.push({ time: '20:00', text: '' });
        if (k === 'faq') arr.push({ q: '', a: '' });
        if (k === 'questions') arr.push({ id: 'q' + Core.uid(4), label: 'سؤال جديد', type: 'text' });
        if (k === 'dress.colors') arr.push(cur.overrides.p && cur.overrides.p.accent || W.tplOf(cur.template).p.accent);
        dirty = true; redraw();
      }
      else if (b.dataset.harm) { const t = W.tplOf(cur.template, cur.overrides); cur.overrides.p = harmony(t.p.accent, b.dataset.harm === 'dark'); dirty = true; redraw(); }
      else if (b.hasAttribute('data-reset')) { cur.overrides = {}; dirty = true; redraw(); }
      else if (b.hasAttribute('data-nomusic')) { cur.music = ''; dirty = true; redraw(); }
    });
    ed.addEventListener('change', async e => {
      const f = e.target; if (!f.dataset.up || !f.files.length) return;
      try {
        for (const file of [...f.files].slice(0, 7)) {
          const url = await API.upload(file, { slug: inv.slug });
          if (f.dataset.up === 'photos') { cur.photos = (cur.photos || []).concat(url).slice(0, 7); } else cur.music = url;
        }
        dirty = true; W.toast('تم الرفع'); redraw();
      } catch (x) { W.toast(x.message); }
    });
    const save = async status => {
      try {
        const slug = $('#slugIn').value.trim();
        const r = await API.call('saveInvite', { id: inv.id, data: cur, status, slug });
        inv.slug = r.slug; $('#slugIn').value = r.slug; dirty = false;
        if (status) { inv.status = status; $('#stChip').textContent = status === 'live' ? 'منشورة' : 'مسودة'; $('#stChip').className = 'chip ' + (status === 'live' ? 'live' : ''); $('[data-pub]').textContent = status === 'live' ? 'إخفاء' : 'حفظ ونشر'; }
        W.toast(status === 'live' ? 'تم الحفظ والنشر' : status === 'draft' ? 'أصبحت مسودة' : 'تم الحفظ');
      } catch (x) { W.toast(x.message); }
    };
    $('[data-save]').addEventListener('click', () => save());
    $('[data-video]').addEventListener('click', e => window.WaadShare.video({ data: cur, slug: inv.slug, live: inv.status === 'live' }, e.currentTarget));
    $('[data-pub]').addEventListener('click', () => save(inv.status === 'live' ? 'draft' : 'live'));
    $('[data-replay]').addEventListener('click', () => { preview(true); setTimeout(() => P.open(), 1500); });
    $('[data-links]').addEventListener('click', () => {
      const l = W.inviteLink(inv.slug), h = W.hostLink(inv.slug, inv.hostKey);
      W.modal(`<h3>روابط الدعوة</h3>${inv.status !== 'live' ? '<p class="warn">الدعوة مسودة: انشروها حتى يفتحها الضيوف.</p>' : ''}<p class="fl">رابط الضيوف</p><p dir="ltr" style="word-break:break-all;font-size:14px">${esc(l)}</p><button class="btn sm" data-c="${esc(l)}">نسخ</button> <button class="btn sm" data-q="${esc(l)}">QR</button><p class="fl" style="margin-top:16px">رابط لوحة العروسين (سري، أرسلوه للعروسين فقط)</p><p dir="ltr" style="word-break:break-all;font-size:14px">${esc(h)}</p><button class="btn sm" data-c="${esc(h)}">نسخ</button>`, (m, close) => {
        m.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => W.copy(b.dataset.c)));
        m.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { close(); W.showQr(b.dataset.q, 'QR الدعوة'); }));
      });
    });
    addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } }, { once: true });
    preview(true); setTimeout(() => P.open(), 1500);
  }

  // ---------- orders ----------
  async function orders() {
    const W = window.Waad; const { esc, $$ } = W;
    const list = await API.call('listOrders', {});
    const pk = Object.fromEntries((W.settings.packages || []).map(p => [p.id, p.name]));
    shell('orders', `<div class="top"><h1>الطلبات</h1></div><div class="panel tblw">${list.length ? `<table class="tbl"><thead><tr><th>التاريخ</th><th>العروسان</th><th>التواصل</th><th>العرس</th><th>الباقة / القالب</th><th>ملاحظات</th><th>الحالة</th><th></th></tr></thead><tbody>
      ${list.map(o => `<tr><td>${esc(W.fmtDate(o.at))}</td><td><b>${esc(o.names)}</b><br><span class="muted">${esc(o.city)}</span>${o.design ? `<br><span class="chip" title="الزبون صمّم الدعوة بنفسه: الأسماء والمواعيد والصور والألوان تنتقل للدعوة">صمّمها الزبون${o.design.photos && o.design.photos.length ? ` · ${o.design.photos.length} صور` : ""}</span>` : ""}</td><td><a dir="ltr" target="_blank" rel="noopener" href="${esc(W.waLink(o.phone, 'مرحبا ' + o.names + '، معكم فريق وعد بخصوص طلب الدعوة رقم ' + o.id))}">${esc(o.phone)}</a></td><td>${esc(W.fmtDate(o.date))}</td><td>${esc(pk[o.package] || o.package)}<br><span class="muted">${esc((W.allTemplates().find(t => t.id === o.template) || {}).name || o.template)}</span></td><td style="max-width:220px;font-size:14px">${esc(o.notes)}</td>
      <td><select class="in" data-st="${esc(o.id)}" aria-label="الحالة">${['new', 'in_progress', 'done', 'cancelled'].map(s => `<option value="${s}"${o.status === s ? ' selected' : ''}>${stLabel(s)}</option>`).join('')}</select></td>
      <td>${o.inviteId ? `<a class="btn sm" href="#/admin/edit/${esc(o.inviteId)}">فتح الدعوة</a>` : `<button class="btn sm pri" data-mk="${esc(o.id)}">إنشاء الدعوة</button>`}</td></tr>`).join('')}</tbody></table>` : '<p class="empty">لا طلبات بعد. الطلبات تصل من صفحة «اطلبوا دعوتكم».</p>'}</div>`);
    $$('[data-st]').forEach(s => s.addEventListener('change', async () => { await API.call('updateOrder', { id: s.dataset.st, status: s.value }); W.toast('تم التحديث'); }));
    $$('[data-mk]').forEach(b => b.addEventListener('click', async () => { const r = await API.call('orderToInvite', { id: b.dataset.mk }); location.hash = '#/admin/edit/' + r.id; }));
  }

  // ---------- template factory ----------
  let allCustom = [];
  async function loadAllTemplates() { try { allCustom = await API.call('listTemplates', {}); } catch (e) { allCustom = []; } window.Waad.customTpls = allCustom; }
  async function factory(id) {
    const W = window.Waad; const { esc, $, $$ } = W;
    await loadAllTemplates();
    if (!id) {
      shell('factory', `<div class="top"><div><h1 style="margin:0">مصنع القوالب</h1><p class="muted" style="margin:0">ابنوا قالباً جديداً من أي قالب جاهز: ألوان، خطوط، افتتاح وحركة. القالب المنشور يظهر في معرض الموقع.</p></div><a class="btn pri" href="#/admin/factory/new">+ قالب جديد</a></div>
        <div class="panel"><h2>قوالبكم (${allCustom.length})</h2>${allCustom.length ? `<div class="grid g4">${allCustom.map(c => `<article class="tcard">${W.thumb(c.id)}<div class="meta"><h3>${esc(c.name)} ${c.published ? '<span class="chip live">منشور</span>' : '<span class="chip">مخفي</span>'}</h3><div class="acts"><a class="btn sm pri" href="#/admin/factory/${esc(c.id)}">تعديل</a><a class="btn sm ghost" href="#/demo/${esc(c.id)}" target="_blank" rel="noopener">معاينة</a></div></div></article>`).join('')}</div>` : '<p class="empty">ما في قوالب مخصصة بعد.</p>'}</div>
        <div class="panel"><h2>ابدؤوا من قالب جاهز</h2><div class="grid g4">${TP.list.map(t => `<article class="tcard">${W.thumb(t.id)}<div class="meta"><h3>${esc(t.name)}</h3><a class="btn sm" href="#/admin/factory/new?base=${esc(t.id)}">ابنِ عليه</a></div></article>`).join('')}</div></div>`);
      return;
    }
    const qBase = new URLSearchParams(location.hash.split('?')[1] || '').get('base');
    const ex = allCustom.find(c => c.id === id);
    const cur = ex ? JSON.parse(JSON.stringify(ex)) : { name: 'قالب جديد', base: TP.byId(qBase) ? qBase : 'garden', overrides: {}, published: false };
    cur.overrides = cur.overrides || {};
    cur.defaults = cur.defaults || {};
    const dtxt = (k, l, area) => `<label class="fl" for="fd_${k}">${l}</label>${area ? `<textarea class="in" id="fd_${k}" data-p="defaults.${k}">${esc(cur.defaults[k] || '')}</textarea>` : `<input class="in" id="fd_${k}" data-p="defaults.${k}" value="${esc(cur.defaults[k] || '')}">`}`;
    const draw = () => {
      const t = TP.resolve(cur.base, null, cur.overrides);
      $('#fxForm').innerHTML = `<div class="panel"><label class="fl" for="tn">اسم القالب</label><input class="in" id="tn" data-k="name" value="${esc(cur.name)}"><label class="fl">مبني على</label><select class="in" data-k="base">${TP.list.map(b => `<option value="${b.id}"${cur.base === b.id ? ' selected' : ''}>${esc(b.name)}</option>`).join('')}</select>
        <label style="display:flex;gap:8px;align-items:center;margin-top:14px"><input type="checkbox" data-k="published"${cur.published ? ' checked' : ''}> منشور في معرض القوالب</label></div>
        <div class="panel"><h2>التصميم</h2>${designControls('overrides', t, cur.overrides)}</div>
        <div class="panel"><h2>النصوص الجاهزة</h2><p class="note">تدخل في كل دعوة جديدة من هذا القالب. اتركوا الحقل فارغاً لاستعمال النص الأصلي.</p>
          <div class="row"><div>${dtxt('headline', 'العنوان الكبير')}</div><div>${dtxt('greeting', 'التحية')}</div></div>${dtxt('hosts', 'الداعون')}${dtxt('intro', 'جملة الدعوة')}${dtxt('welcome', 'كلمة الترحيب', 1)}${dtxt('verse', 'الآية أو العبارة')}${dtxt('story', 'حكايتنا')}${dtxt('closing', 'جملة الختام')}</div>
        <div class="panel"><h2>الصور الجاهزة</h2><p class="note">تظهر في معاينة القالب وتدخل في الدعوات الجديدة. الأولى غلاف، والثانية والخامسة بين الأقسام، والثالثة والرابعة بجانب اللباس. بدون صور تُستعمل صور المعاينة.</p>
          <div>${(cur.defaults.photos || []).map((u, i) => `<span style="display:inline-block;position:relative;margin:4px"><img src="${esc(u)}" alt="" style="width:74px;height:74px;object-fit:cover;border-radius:10px"><button type="button" class="btn sm danger" style="position:absolute;top:-6px;left:-6px;min-height:26px;padding:0 8px" data-fprm="${i}" aria-label="حذف الصورة">✕</button></span>`).join('')}</div><input type="file" accept="image/*" multiple data-fpup class="in" style="margin-top:8px"></div>
        <div class="panel"><h2>أقسام الدعوة</h2><p class="note">الترتيب والعناوين والأقسام الإضافية لكل دعوة جديدة من هذا القالب.</p>${sectionsHtml(TP.sectionOrder(cur, null))}</div>`;
      preview(false);
    };
    shell('factory', `<div class="top"><div><a href="#/admin/factory">← مصنع القوالب</a><h1 style="margin:4px 0 0">${ex ? 'تعديل قالب' : 'قالب جديد'}</h1></div><div class="acts"><button class="btn pri" data-save>حفظ القالب</button>${ex ? '<button class="btn danger" data-del>حذف</button>' : ''}</div></div>
      <div class="ed"><div id="fxForm"></div><div class="pv"><div id="pvPhone"></div><div class="acts"><button class="btn sm" data-replay>إعادة الافتتاح</button></div></div></div>`);
    const P = W.phone($('#pvPhone'));
    const preview = op => { const t = TP.resolve(cur.base, null, cur.overrides); const pl = W.samplePayload(cur.base); TP.applyDefaults(pl.data, { defaults: cur.defaults, sections: cur.sections }); P.show(pl, t, { skipOpening: !op }); contrastReport($('[data-contrast]'), t); };
    const later = debounce(() => preview(false), 400);
    const fx = $('#fxForm');
    fx.addEventListener('input', e => {
      const i = e.target;
      if (i.dataset.k) { cur[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value; if (i.dataset.k === 'base') { cur.overrides = {}; draw(); } return; }
      if (i.dataset.p) { set(cur, i.dataset.p, i.value); later(); }
    });
    fx.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.harm) { const t = TP.resolve(cur.base, null, cur.overrides); cur.overrides.p = harmony(t.p.accent, b.dataset.harm === 'dark'); draw(); }
      if (b.hasAttribute('data-reset')) { cur.overrides = {}; draw(); }
      if (b.dataset.fprm !== undefined) { cur.defaults.photos.splice(+b.dataset.fprm, 1); draw(); }
    });
    fx.addEventListener('change', async e => {
      const f = e.target; if (!f.hasAttribute('data-fpup') || !f.files.length) return;
      try { for (const file of [...f.files].slice(0, 8)) cur.defaults.photos = (cur.defaults.photos || []).concat(await API.upload(file, {})).slice(0, 8); W.toast('تم الرفع'); draw(); } catch (x) { W.toast(x.message); }
    });
    bindSections(fx, cur, () => null, () => later(), draw);
    $('[data-save]').addEventListener('click', async () => { const r = await API.call('saveTemplate', cur); cur.id = r.id; await W.reloadPublic(); W.toast('تم حفظ القالب'); if (!ex) location.replace('#/admin/factory/' + r.id); });
    const del = $('[data-del]'); if (del) del.addEventListener('click', async () => { if (!confirm('حذف القالب «' + cur.name + '»؟ الدعوات المبنية عليه ترجع للقالب الأصلي.')) return; await API.call('deleteTemplate', { id: cur.id }); await W.reloadPublic(); location.hash = '#/admin/factory'; });
    $('[data-replay]').addEventListener('click', () => { preview(true); setTimeout(() => P.open(), 1500); });
    draw(); preview(true); setTimeout(() => P.open(), 1500);
  }

  // ---------- invitation sections: order, show/hide, titles, custom sections (used by the editor and the factory) ----------
  function sectionsHtml(list) {
    const { esc } = window.Waad;
    return list.map((s, i) => {
      const def = TP.SECTIONS.find(x => x.id === s.id);
      const name = s.custom ? TP.CUSTOM_KINDS[s.custom] : def.name;
      const canTitle = !!s.custom || (def && def.title !== undefined);
      let body = '';
      if (canTitle) body += `<label class="fl" for="xt_${i}">العنوان${s.custom ? '' : ' (اتركوه فارغاً للعنوان الأصلي)'}</label><input class="in" id="xt_${i}" data-xt="${i}.title" value="${esc(s.title || '')}" placeholder="${esc((def && def.title) || '')}">`;
      if (s.custom) body += `<label class="fl" for="xx_${i}">${s.custom === 'quote' ? 'العبارة' : s.custom === 'photo' ? 'تعليق تحت الصورة (اختياري)' : 'النص'}</label><textarea class="in" id="xx_${i}" data-xt="${i}.text">${esc(s.text || '')}</textarea>`;
      if (s.custom && s.custom !== 'quote') body += `<label class="fl">الصورة</label><div class="imgf">${s.img ? `<img src="${esc(s.img)}" alt="">` : ''}<input type="file" accept="image/*" class="in" style="max-width:260px" data-xup="${i}">${s.img ? `<button type="button" class="btn sm danger" data-xclr="${i}">إزالة</button>` : ''}</div>`;
      return `<div class="scard${s.on === false ? ' off' : ''}"><div class="sh"><b>${esc(name)}${s.custom && s.title ? ' · ' + esc(s.title) : ''}</b>
        <label class="tg"><input type="checkbox" data-xon="${i}"${s.on !== false ? ' checked' : ''}> ظاهر</label>
        <button type="button" class="btn sm ghost" data-xmv="${i}" data-d="-1" aria-label="تحريك للأعلى"${i ? '' : ' disabled'}>↑</button><button type="button" class="btn sm ghost" data-xmv="${i}" data-d="1" aria-label="تحريك للأسفل"${i < list.length - 1 ? '' : ' disabled'}>↓</button>
        ${s.custom ? `<button type="button" class="btn sm danger" data-xdel="${i}" aria-label="حذف القسم">✕</button>` : ''}</div>${body ? `<div class="sb">${body}</div>` : ''}</div>`;
    }).join('') + `<div class="addrow">${Object.entries(TP.CUSTOM_KINDS).map(([k, n]) => `<button type="button" class="btn sm" data-xadd="${k}">+ ${n}</button>`).join('')}<button type="button" class="btn sm ghost" data-xreset>الترتيب الأصلي</button></div>
      <p class="note">بعض الأقسام تظهر فقط إذا فيها محتوى: الصور الفاصلة تحتاج صوراً، والعدّ التنازلي يختفي بعد الموعد. التصميم الكلاسيكي لا يستعمل الصور الفاصلة والخريطة.</p>`;
  }
  // obj.sections is the list; tplFn gives the template whose order is the starting point
  function bindSections(root, obj, tplFn, changed, redraw) {
    const W = window.Waad;
    const L = () => (obj.sections && obj.sections.length) ? obj.sections : (obj.sections = TP.sectionOrder(obj, tplFn()));
    root.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.xon !== undefined) { L()[+t.dataset.xon].on = t.checked; changed(); redraw(); }
      else if (t.dataset.xt) { const [i, k] = t.dataset.xt.split('.'); L()[+i][k] = t.value; changed(); }
    });
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const l = L();
      if (b.dataset.xmv !== undefined) { const i = +b.dataset.xmv, j = i + +b.dataset.d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; }
      else if (b.dataset.xdel !== undefined) { if (!confirm('حذف هذا القسم؟')) return; l.splice(+b.dataset.xdel, 1); }
      else if (b.dataset.xadd) { const at = Math.max(0, l.findIndex(s => s.id === 'closing')); l.splice(at === -1 ? l.length : at, 0, { id: 'x-' + Core.uid(5), custom: b.dataset.xadd, on: true, title: b.dataset.xadd === 'text' ? 'عنوان القسم' : '', text: '', img: '' }); }
      else if (b.dataset.xclr !== undefined) { l[+b.dataset.xclr].img = ''; }
      else if (b.hasAttribute('data-xreset')) { if (!confirm('إرجاع الأقسام لترتيب القالب؟ الأقسام المضافة تُحذف.')) return; obj.sections = []; delete obj.sections; }
      else return;
      changed(); redraw();
    });
    root.addEventListener('change', async e => {
      const f = e.target; if (f.dataset.xup === undefined || !f.files.length) return;
      try { L()[+f.dataset.xup].img = await API.upload(f.files[0], {}); changed(); W.toast('تم الرفع'); redraw(); } catch (x) { W.toast(x.message); }
    });
  }

  // ---------- generic field form (site editor) ----------
  function fieldRow(obj, f, base, ctx) {
    const W = window.Waad; const { esc } = W;
    const [k, label, kind, sub] = f; const p = base + '.' + k; const v = obj[k]; const id = 'sf_' + p.replace(/\W/g, '_');
    if (kind === 'text') return `<label class="fl" for="${id}">${label}</label><input class="in" id="${id}" data-sp="${p}" value="${esc(v == null ? '' : v)}"${k === 'href' ? ' dir="ltr" placeholder="#/order"' : ''}>`;
    if (kind === 'num') return `<label class="fl" for="${id}">${label}</label><input class="in" id="${id}" type="number" min="0" max="40" data-sp="${p}" data-num value="${esc(v == null ? '' : v)}" style="max-width:140px">`;
    if (kind === 'area') return `<label class="fl" for="${id}">${label}</label><textarea class="in" id="${id}" data-sp="${p}">${esc(v || '')}</textarea>`;
    if (kind === 'lines') return `<label class="fl" for="${id}">${label}</label><textarea class="in" id="${id}" data-sp="${p}" data-lines>${esc((v || []).join('\n'))}</textarea>`;
    if (kind === 'bool') return `<label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" data-sp="${p}"${v ? ' checked' : ''}> ${label}</label>`;
    if (kind === 'icon') return `<label class="fl" for="${id}">${label}</label><select class="in" id="${id}" data-sp="${p}">${Object.entries(window.WaadSite.ICONS).map(([ik, n]) => `<option value="${ik}"${v === ik ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
    if (kind === 'img') return `<label class="fl">${label}</label><div class="imgf">${v ? `<img src="${esc(v)}" alt="">` : ''}<input type="file" accept="image/*" class="in" style="max-width:260px" data-sup="${p}" aria-label="${esc(label)}">${v ? `<button type="button" class="btn sm danger" data-sclr="${p}">إزالة</button>` : ''}</div>`;
    if (kind === 'pkgfeats') return (ctx.packages || []).map((pk, i) => `<label class="fl" for="${id}_${i}">مزايا باقة «${esc(pk.name)}» (كل ميزة في سطر)</label><textarea class="in" id="${id}_${i}" data-sp="${p}.${i}">${esc((v || [])[i] || '')}</textarea>`).join('');
    if (kind === 'list') return `<label class="fl">${label} (${(v || []).length})</label>${(v || []).map((it, i) => `<div class="litem"><button type="button" class="btn sm danger x" data-lrm="${p}.${i}" aria-label="حذف">✕</button>${i ? `<button type="button" class="btn sm ghost" style="position:absolute;top:8px;left:52px;min-height:28px;padding:0 9px" data-lup="${p}.${i}" aria-label="تحريك للأعلى">↑</button>` : ''}${sub.map(sf => fieldRow(it, sf, p + '.' + i, ctx)).join('')}</div>`).join('')}<button type="button" class="btn sm" style="margin-top:10px" data-ladd="${p}" data-lt="${esc(ctx.type)}">+ إضافة</button>`;
    return '';
  }

  // ---------- site content editor ----------
  async function siteEditor() {
    const W = window.Waad; const { esc, $, $$ } = W; const WS = window.WaadSite;
    const s = await API.call('getSettings', {});
    let site = WS.merge(s.site);
    const open = new Set(['hero']);
    let dirty = false;
    shell('site', `<div class="top"><div><h1 style="margin:0">محتوى الموقع</h1><p class="muted" style="margin:0">كل نص وصورة وقسم في الصفحة الرئيسية. رتّبوا الأقسام، أخفوها، أو أضيفوا أقساماً جديدة. المعاينة تتحدث وأنتم تكتبون.</p></div>
      <div class="acts"><button class="btn" data-def>المحتوى الأصلي</button><button class="btn pri" data-save>حفظ ونشر</button></div></div>
      <div class="sited"><div id="siteF"></div><div class="pvw mob"><div class="acts" style="margin-bottom:8px;justify-content:center"><button class="btn sm" data-pv="mob">جوال</button><button class="btn sm" data-pv="desk">كمبيوتر</button><a class="btn sm ghost" href="#/" target="_blank" rel="noopener">فتح الموقع</a></div><iframe title="معاينة الموقع" src="${esc(location.href.split('#')[0])}#/"></iframe></div></div>`);
    const fr = $('.pvw iframe');
    const post = () => { try { fr.contentWindow.postMessage({ type: 'waad-site', site: JSON.parse(JSON.stringify(site)) }, location.origin); } catch (e) {} };
    fr.addEventListener('load', () => setTimeout(post, 700));
    const later = debounce(post, 300);
    const changed = () => { dirty = true; later(); };
    const ctx = { packages: s.packages };
    const card = (sec, i) => {
      const sc = WS.SCHEMA[sec.type]; const isOpen = open.has(sec.id);
      return `<div class="scard${sec.on === false ? ' off' : ''}"><div class="sh"><b>${esc(sc.name)}${sc.custom && sec.title ? ' · ' + esc(sec.title) : ''}</b>
        <label class="tg"><input type="checkbox" data-sp="sections.${i}.on"${sec.on !== false ? ' checked' : ''} data-redraw> ظاهر</label>
        <button type="button" class="btn sm ghost" data-smv="${i}" data-d="-1" aria-label="تحريك للأعلى"${i ? '' : ' disabled'}>↑</button><button type="button" class="btn sm ghost" data-smv="${i}" data-d="1" aria-label="تحريك للأسفل"${i < site.sections.length - 1 ? '' : ' disabled'}>↓</button>
        ${sc.custom ? `<button type="button" class="btn sm danger" data-sdel="${i}" aria-label="حذف القسم">✕</button>` : ''}
        <button type="button" class="btn sm${isOpen ? ' pri' : ''}" data-sopen="${esc(sec.id)}" aria-expanded="${isOpen}">${isOpen ? 'إغلاق' : 'تعديل'}</button></div>
        ${isOpen ? `<div class="sb">${sc.note ? `<p class="note">${esc(sc.note)}</p>` : ''}${sc.fields.map(f => fieldRow(sec, f, 'sections.' + i, Object.assign({ type: sec.type }, ctx))).join('')}</div>` : ''}</div>`;
    };
    const draw = () => {
      $('#siteF').innerHTML = `<div class="scard"><div class="sh"><b>عام</b><button type="button" class="btn sm${open.has('_g') ? ' pri' : ''}" data-sopen="_g">${open.has('_g') ? 'إغلاق' : 'تعديل'}</button></div>${open.has('_g') ? `<div class="sb">${fieldRow(site.nav, ['cta', 'زر الطلب في الشريط العلوي', 'text'], 'nav', ctx)}${fieldRow(site.footer, ['text', 'سطر التذييل', 'text'], 'footer', ctx)}<p class="note">اسم العلامة والأسعار وواتساب من صفحة الإعدادات.</p></div>` : ''}</div>`
        + site.sections.map(card).join('')
        + `<div class="addrow">${Object.entries(WS.SCHEMA).filter(([, v]) => v.custom).map(([k, v]) => `<button type="button" class="btn sm" data-sadd="${k}">+ ${esc(v.name)}</button>`).join('')}</div>`;
    };
    const F = $('#siteF');
    F.addEventListener('input', e => {
      const i = e.target; if (!i.dataset.sp) return;
      let v = i.type === 'checkbox' ? i.checked : i.value;
      if (i.hasAttribute('data-lines')) v = v.split('\n');
      if (i.hasAttribute('data-num')) v = parseInt(v) || 0;
      set(site, i.dataset.sp, v); changed();
      if (i.hasAttribute('data-redraw')) draw();
    });
    F.addEventListener('change', async e => {
      const f = e.target; if (!f.dataset.sup || !f.files.length) return;
      try { set(site, f.dataset.sup, await API.upload(f.files[0], {})); changed(); W.toast('تم الرفع'); draw(); } catch (x) { W.toast(x.message); }
    });
    F.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.sopen) { open.has(b.dataset.sopen) ? open.delete(b.dataset.sopen) : open.add(b.dataset.sopen); draw(); return; }
      if (b.dataset.smv !== undefined) { const i = +b.dataset.smv, j = i + +b.dataset.d; const l = site.sections; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; }
      else if (b.dataset.sdel !== undefined) { if (!confirm('حذف هذا القسم من الموقع؟')) return; site.sections.splice(+b.dataset.sdel, 1); }
      else if (b.dataset.sadd) { const t = b.dataset.sadd; const id = 's-' + Core.uid(5); const at = site.sections.findIndex(x => x.id === 'band'); site.sections.splice(at === -1 ? site.sections.length : at, 0, Object.assign({ id, type: t, on: true }, JSON.parse(JSON.stringify(WS.NEW[t])))); open.add(id); }
      else if (b.dataset.sclr) { set(site, b.dataset.sclr, ''); }
      else if (b.dataset.lrm) { const ks = b.dataset.lrm.split('.'); const idx = +ks.pop(); get(site, ks.join('.')).splice(idx, 1); }
      else if (b.dataset.lup) { const ks = b.dataset.lup.split('.'); const idx = +ks.pop(); const arr = get(site, ks.join('.')); [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]]; }
      else if (b.dataset.ladd) { const arr = get(site, b.dataset.ladd) || (set(site, b.dataset.ladd, []), get(site, b.dataset.ladd)); arr.push(JSON.parse(JSON.stringify(WS.BLANK_ITEM[b.dataset.lt] || {}))); }
      else return;
      changed(); draw();
    });
    $('[data-save]').addEventListener('click', async () => {
      try { await API.call('saveSettings', { brand: s.brand, whatsapp: s.whatsapp, currency: s.currency, packages: s.packages, site }); await W.reloadPublic(); dirty = false; W.toast('تم الحفظ. الموقع محدّث'); }
      catch (x) { W.toast(/quota/i.test(x.message) ? 'مساحة المتصفح امتلأت: استعملوا صوراً أصغر أو شغّلوا الخادم' : x.message); }
    });
    $('[data-def]').addEventListener('click', () => { if (!confirm('إرجاع كل نصوص وأقسام الموقع للمحتوى الأصلي؟ (لا يُحفظ قبل «حفظ ونشر»)')) return; site = WS.merge(null); changed(); draw(); });
    $$('[data-pv]').forEach(b => b.addEventListener('click', () => $('.pvw').classList.toggle('mob', b.dataset.pv === 'mob')));
    addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } }, { once: true });
    draw();
  }

  // ---------- settings ----------
  async function settingsPage() {
    const W = window.Waad; const { esc, $, $$ } = W;
    const s = await API.call('getSettings', {});
    shell('settings', `<h1>الإعدادات</h1><form class="panel" id="stF"><div class="row"><div><label class="fl" for="sB">اسم العلامة</label><input class="in" id="sB" value="${esc(s.brand)}"></div><div><label class="fl" for="sW">واتساب الطلبات (مع رمز الدولة)</label><input class="in" id="sW" dir="ltr" value="${esc(s.whatsapp)}" placeholder="+9627…"></div></div>
      <label class="fl" for="sC">رمز العملة</label><input class="in" id="sC" value="${esc(s.currency)}" style="max-width:120px">
      <h2 style="margin-top:20px">الباقات</h2>${s.packages.map((p, i) => `<div class="row" style="grid-template-columns:2fr 1fr"><div><label class="fl">اسم الباقة ${i + 1}</label><input class="in" data-pn="${i}" value="${esc(p.name)}"></div><div><label class="fl">السعر</label><input class="in" data-pp="${i}" type="number" min="0" value="${esc(p.price)}"></div></div>`).join('')}
      <div style="margin-top:16px"><button class="btn pri">حفظ الإعدادات</button></div></form>
      <div class="panel"><h2>النسخ الاحتياطي</h2><p class="muted">ملف فيه كل الدعوات والضيوف والطلبات. ${API.mode === 'server' ? 'الخادم يحفظ نسخة تلقائية كل 6 ساعات في مجلد data.' : ''}</p><div class="acts"><button class="btn" data-exp>تنزيل نسخة احتياطية</button>${API.mode === 'local' ? '<button class="btn danger" data-reset>إعادة البيانات التجريبية</button>' : ''}</div></div>`);
    $('#stF').addEventListener('submit', async e => {
      e.preventDefault();
      const pk = s.packages.map((p, i) => ({ id: p.id, name: $(`[data-pn="${i}"]`).value, price: +$(`[data-pp="${i}"]`).value, feats: p.feats }));
      await API.call('saveSettings', { brand: $('#sB').value, whatsapp: $('#sW').value, currency: $('#sC').value, packages: pk });
      await W.reloadPublic(); W.toast('تم الحفظ');
    });
    $('[data-exp]').addEventListener('click', async () => { const data = API.mode === 'local' ? API.exportLocal() : JSON.stringify(await API.call('exportDb', {}), null, 1); W.download('waad-backup-' + new Date().toISOString().slice(0, 10) + '.json', data, 'application/json'); });
    const rs = $('[data-reset]'); if (rs) rs.addEventListener('click', async () => { if (!confirm('مسح كل البيانات في هذا المتصفح والرجوع للبيانات التجريبية؟')) return; API.resetLocal(); await W.reloadPublic(); W.toast('تمت الإعادة'); settingsPage(); });
  }

  window.WaadAdmin = { page, harmony };
})();

;
/* Team dashboard, #/admin/templates: every design of the gallery, and what the team may change in it. Nothing is saved before «حفظ»;
   until then the draft is laid over the originals (WaadTemplates.setTpls), so the phone shows exactly what a visitor would get. */
(function () {
  'use strict';
  const API = window.WaadAPI, TP = window.WaadTemplates, Core = window.WaadCore, clone = o => JSON.parse(JSON.stringify(o));
  const TEXTS = [['headline', 'العنوان الكبير'], ['greeting', 'التحية'], ['hosts', 'الداعون'], ['intro', 'جملة الدعوة'], ['welcome', 'كلمة الترحيب', 1], ['verse', 'الآية أو العبارة', 1], ['story', 'حكايتنا', 1], ['closing', 'جملة الختام', 1]];
  // the fields below change something visible in every design (measured: work/tests/tpl-fields.js), except the background of a dark one, which its
  // painted scene owns: there the page says so instead of showing a dead field. The plain designs write the names in their title font (`d`)
  const norm = s => String(s || '').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const CSS = `.tpm-bar{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px}.tpm-bar .in{flex:1 1 150px;width:auto;margin:0}
.tpm-l{list-style:none;margin:0;padding:0}.tpm{background:var(--paper);border:1px solid var(--line);border-radius:14px;margin-bottom:10px}.tpm.off .tpm-h img{opacity:.4;filter:grayscale(1)}
.tpm-h{display:grid;grid-template-columns:54px minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:10px 12px}.tpm-h>img{width:54px;height:90px;object-fit:cover;border-radius:8px;background:var(--line)}
.tpm-h b{font-size:17px}.tpm-h small{display:block;color:var(--mu);font-size:13px;line-height:1.5}.tpm-h .chip{font-size:12px}
.tpm-a{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}.tpm-a .btn,.tpm-f .btn{min-height:44px;min-width:44px;padding:0 12px}.tpm-a [aria-pressed=true]{background:#2E5E45;color:#fff;border-color:#2E5E45}
.tpm-f{border-top:1px solid var(--line);padding:6px 14px 16px}.tpm-f fieldset{border:0;padding:0;margin:14px 0 0;min-width:0}.tpm-f legend{font-weight:700;padding:0}.tpm-o{display:flex;flex-wrap:wrap;gap:4px 16px}.tpm-o label{display:flex;gap:8px;align-items:center;min-height:44px}.tpm-o input{width:20px;height:20px}
.tpm-v{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.tpm-no{background:#F3ECDD;border-radius:10px;padding:8px 12px;font-size:14px;margin:8px 0}.tpm-c{display:flex;gap:18px;flex-wrap:wrap}.tpm-c label{display:flex;align-items:center;gap:8px;min-height:44px}.tpm-c input{width:54px;height:44px;padding:2px}
.ed>div:has(.tpm-l){min-width:0}.tpm-l,.tpm,.tpm-f{min-width:0;max-width:100%}.tpm-go{contain:inline-size;position:sticky;top:var(--tpm-top,0px);z-index:6;display:flex;gap:6px;overflow-x:auto;background:var(--paper);margin:0 -14px;padding:8px 14px;border-bottom:1px solid var(--line)}.tpm-go .btn{flex:none}[data-at]{scroll-margin-top:calc(var(--tpm-top,0px) + 72px)}@media(min-width:1001px){.tpm-go [data-go=look]{display:none}}
.tpm-s{display:grid;grid-template-columns:auto 1fr auto auto;gap:6px 10px;align-items:center;margin-top:8px}.tpm-s[hidden]{display:none}.tpm-s label{grid-column:1/-1;font-weight:500}.tpm-s input{width:100%;min-height:44px;accent-color:#8A6A2B}.tpm-s small{color:var(--mu)}.tpm-s output{min-width:3.4em;text-align:center}.tpm-w summary{min-height:44px;display:list-item;line-height:44px;cursor:pointer;font-weight:500}.tpm-w label{display:block;margin:8px 0}.tpm-w label span{display:block;font-size:13px;color:var(--mu);margin-bottom:2px}
.tpm-save{position:sticky;bottom:0;z-index:5;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:10px 14px;box-shadow:0 -10px 30px -18px rgba(30,28,26,.5)}.tpm-save span{flex:1 1 160px}
.tpm-wm{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.tpm-wm i{height:120px;border-radius:12px;display:grid;place-items:center;font:700 22px Tajawal,sans-serif}.tpm-pv{margin-top:14px;display:flex;flex-direction:column;align-items:center;gap:10px}
.tpm :is(button,input,select,textarea):focus-visible,.tpm-bar :focus-visible,.tpm-save :focus-visible{outline:3px solid #8A6A2B;outline-offset:2px}
@media(max-width:560px){.tpm-h{grid-template-columns:54px minmax(0,1fr)}.tpm-a{grid-column:1/-1;justify-content:space-between}.tpm-a .btn{padding:0 9px;font-size:14px}}`;

  // what the design itself says, gathered from the preview while it is drawn (WaadI18n.say): never the couple's words, dates or numbers
  const KIND = [['h', 'عناوين الأقسام'], ['o', 'الافتتاحية'], ['b', 'الأزرار والتلميحات'], ['x', 'عبارات أخرى']];
  const kind = p => p.closest('.op') ? 'o' : p.closest('h1,h2,h3') ? 'h' : p.closest('button,a,label,[class*=tap],[class*=hint],[role=button]') ? 'b' : 'x';
  const strings = o => typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : [];

  let away = null;   // removes this page's guards against leaving with unsaved work

  async function page(shell, contrastReport) {
    if (away) away();
    const W = window.Waad, { esc, $, $$ } = W, st = await API.call('getSettings', {}), pub = window.WAAD_TPLS || null, local = API.mode === 'local';
    if (!$('#tpmCss')) { const s = document.createElement('style'); s.id = 'tpmCss'; s.textContent = CSS; document.head.append(s); }
    // the originals, read before anything is laid over them
    TP.setTpls(null); const O = TP.families(W.showcase(TP.list)).map(f => ({ id: f.id, name: f.name, st: f.members[0].st, desc: f.members[0].desc || '', ids: f.members.map(m => m.id), t: Object.fromEntries(f.members.map(m => [m.id, clone(TP.resolve(m.id))])) }));
    const G = Object.fromEntries(O.map(f => [f.id, f])), HOME = {}, OCC0 = {}; O.forEach(f => { HOME[f.id] = W.homeOcc(f.ids[0]) || 'wedding'; OCC0[f.id] = Object.keys(Core.OCC).filter(k => f.ids.some(i => W.fitsOcc(i, k))); });
    const blank = () => ({ f: {}, v: {}, order: [], mark: { on: true, text: '' } }), start = () => Object.assign(blank(), clone(st.tpls || pub || {})), cards0 = () => st.cards || (pub && pub.cards) || [];
    let d = start(), cards = new Set(cards0()), open = '', ver = '', q = '', occ = '', stat = '', dirty = false;
    const order = () => { const o = d.order.filter(id => G[id]); return o.length ? o.concat(O.map(f => f.id).filter(id => !o.includes(id))) : O.map(f => f.id); };
    const of = id => d.f[id] || {}, name = f => of(f.id).name || f.name, occs = f => of(f.id).occ || OCC0[f.id], home = id => (of(id).occ && !of(id).occ.includes(HOME[id]) ? of(id).occ[0] : HOME[id]);
    const own = f => !!(d.f[f.id] || f.ids.some(i => d.v[i]) || (f.st && cards.has(f.st))), hid = f => !!of(f.id).hide;
    const out = () => { const x = clone(d); Object.entries(x.f).forEach(([id, y]) => { if (!G[id]) return; y.ids = G[id].ids; if (y.text) y.home = home(id); }); return Core.cleanTpls(x); };
    const lay = () => { TP.setTpls(out()); TP.setCards([...cards]); };
    // one field of one design: an empty value, or the original one, is no change at all
    function put(id, k, v) { const x = d.f[id] = d.f[id] || {}; if (v === undefined || v === '' || v === false) delete x[k]; else x[k] = v; if (!Object.keys(x).length) delete d.f[id]; }

    shell('templates', `<div class="top"><div><h1 style="margin:0">إدارة القوالب</h1><p class="muted" style="margin:0">ما يراه الزائر من كل تصميم: ظهوره وترتيبه واسمه ومناسباته وكتاباته وسرعته وألوانه. ما تغيّرونه في الشكل يسري أيضاً على الدعوات القائمة التي لم تحدّد شكلاً خاصاً بها.</p></div></div>
      ${local ? `<div class="tpm-no" data-local><b>الحفظ هنا في متصفحكم أنتم فقط.</b> بعد الحفظ نزّلوا الملف وأرسلوه لينشر لكل الزوار.</div>` : ''}
      <details class="panel" id="tpmM"><summary><b>العلامة المائية على المعاينة</b></summary><p class="note">كلمات شفافة مائلة فوق كل معاينة قبل الاشتراك، ولا تظهر في الدعوة المنشورة. تذكّر الناظر أن هذه معاينة، ولا تمنع أحداً من التصوير أو النسخ.</p>
        <div class="tpm-o"><label><input type="checkbox" data-mon${d.mark.on !== false ? ' checked' : ''}> ظاهرة على المعاينة</label></div><label class="fl" for="tpmT">نص العلامة</label><input class="in" id="tpmT" data-mt maxlength="40" value="${esc(d.mark.text || '')}" placeholder="معاينة · ${esc((window.BRAND || {}).name || st.brand)}"><div class="tpm-wm" aria-hidden="true"><i style="background-color:#FBF6EC;color:#1E1C1A">لين وكريم</i><i style="background-color:#171A2C;color:#F4EFE6">لين وكريم</i></div></details>
      <div class="ed"><div><div class="tpm-bar" role="search"><input class="in" type="search" data-q placeholder="ابحثوا عن تصميم" aria-label="بحث"><select class="in" data-occ aria-label="المناسبة"><option value="">كل المناسبات</option>${Object.entries(Core.OCC).map(([k, o]) => `<option value="${k}">${esc(o.label)}</option>`).join('')}</select><select class="in" data-stat aria-label="الحالة"><option value="">كل الحالات</option><option value="on">ظاهر</option><option value="off">مخفي</option><option value="own">معدّل</option></select></div>
        <p class="muted" role="status" data-say style="margin:0 0 8px"></p><ul class="tpm-l"></ul>
        <div class="tpm-save"><span data-state role="status"></span><button type="button" class="btn sm" data-down>تنزيل الملف</button>${local && st.tpls ? '<button type="button" class="btn sm ghost" data-drop>رجوع إلى المنشور</button>' : ''}<button type="button" class="btn sm ghost" data-all>الكل للأصل</button><button type="button" class="btn pri" data-save>حفظ</button></div></div>
      <div class="pv" id="tpmSide"><div class="tpm-pv" id="tpmPv"><div class="tpm-v" data-vers></div><div id="tpmPhone"></div><button type="button" class="btn sm" data-play>شاهدوا الافتتاحية</button></div></div></div>`);
    const L = $('.tpm-l'), P = W.phone($('#tpmPhone')), pv = $('#tpmPv'), say = t => { $('[data-say]').textContent = t; };

    const shown = () => { const w = norm(q).split(/\s+/).filter(Boolean); return order().map(id => G[id]).filter(f => (!occ || occs(f).includes(occ)) && (!stat || (stat === 'own' ? own(f) : hid(f) === (stat === 'off'))) && w.every(x => norm([name(f), f.name, f.id, of(f.id).desc || f.desc, ...f.ids.map(i => f.t[i].name)].join(' ')).includes(x))); };
    const row = f => { const id = f.id, on = !hid(f), at = order().indexOf(id), n = O.length, b = (k, l, a, dis) => `<button type="button" class="btn sm" data-${k}="${id}" aria-label="${a} «${esc(name(f))}»"${dis ? ' disabled' : ''}>${l}</button>`;
      return `<li class="tpm${on ? '' : ' off'}" data-id="${id}"><div class="tpm-h"><img src="img/g/${f.ids[0]}.webp" alt="" width="54" height="90" loading="lazy"><div><b>${esc(name(f))}</b> ${on ? '' : '<span class="chip">مخفي</span>'} ${own(f) ? '<span class="chip live">معدّل</span>' : ''}<small>${at + 1} من ${n} · ${f.ids.length === 1 ? 'لون واحد' : f.ids.length === 2 ? 'لونان' : f.ids.length + ' ألوان'}</small><small>${occs(f).map(k => esc(Core.OCC[k].label)).join('، ')}</small></div>
        <div class="tpm-a"><button type="button" class="btn sm" data-eye="${id}" aria-pressed="${on}" aria-label="إظهار «${esc(name(f))}» في المعرض">${on ? 'ظاهر' : 'مخفي'}</button>${b('top', '⇈', 'إلى أول القائمة', !at)}${b('up', '↑', 'رفع', !at)}${b('dn', '↓', 'تنزيل', at === n - 1)}<button type="button" class="btn sm${open === id ? ' pri' : ''}" data-open="${id}" aria-expanded="${open === id}">${open === id ? 'إغلاق' : 'تعديل'}</button></div></div>${open === id ? form(f) : ''}</li>`; };
    const paceT = v => v === 1 ? 'عادي' : '×' + v.toFixed(1), slide = (k, l, v) => `<div class="tpm-s"><label for="tpm_${k}">${l}</label><small>أبطأ</small><input type="range" id="tpm_${k}" data-pace="${k}" min="0.6" max="1.6" step="0.1" value="${v || 1}"><small>أسرع</small><output for="tpm_${k}">${paceT(v || 1)}</output></div>`;
    function form(f) {
      const id = f.id, x = of(id), t0 = f.t[ver] || f.t[f.ids[0]], v = d.v[ver] || {}, p = v.p || {}, dark = !!t0.dark, big = t0.layout === 'luxe' ? 's' : 'd', fs = x.f || {}, h = home(id);
      const sel = (k, list, l) => `<div><label class="fl" for="tpm_${k}">${l}</label><select class="in" id="tpm_${k}" data-font="${k}"><option value="">خط التصميم (${esc(t0.f[k] || t0.f.d)})</option>${list.filter(y => y !== (t0.f[k] || t0.f.d)).map(y => `<option${fs[k] === y ? ' selected' : ''}>${esc(y)}</option>`).join('')}</select></div>`;
      const say = k => esc(String(base[k] || '').slice(0, 160) || 'فارغ في الأصل');
      return `<div class="tpm-f"><nav class="tpm-go" aria-label="ماذا تعدّلون؟">${[['look', 'المعاينة'], ['text', 'النصوص'], ['words', 'العناوين والأزرار'], ['speed', 'السرعة'], ['name', 'الاسم'], ['color', 'الألوان'], ['font', 'الخطوط']].map(([k, l]) => `<button type="button" class="btn sm" data-go="${k}">${l}</button>`).join('')}</nav><div data-slot data-at="look"></div>
        <fieldset data-at="text"><legend>نصوص الدعوة</legend><p class="note">تدخل في كل دعوة جديدة من هذا التصميم حين تكون مناسبتها «${esc(Core.OCC[h].label)}»؛ لبقية المناسبات نصوصها. الباهت هو النص الأصلي، ويبقى إن تركتم الحقل فارغاً.</p>${TEXTS.map(([k, l, a]) => `<label class="fl" for="tpm_${k}">${l}</label>${a ? `<textarea class="in" id="tpm_${k}" data-x="${k}" placeholder="${say(k)}">${esc((x.text || {})[k])}</textarea>` : `<input class="in" id="tpm_${k}" data-x="${k}" placeholder="${say(k)}" value="${esc((x.text || {})[k])}">`}`).join('')}</fieldset>
        <fieldset class="tpm-w" data-at="words"><legend>كتابات التصميم نفسه</legend><p class="note">العناوين والأزرار والتلميحات. فوق كل حقل نصه الأصلي، والتعديل يظهر في كل مناسبة وكل لون، وفي الدعوات القائمة أيضاً. الفارغ يعني الأصل. النسخة الإنجليزية، والكلمات المرسومة داخل المشهد، ورسائل ما بعد إرسال الرد لا تُعدَّل من هنا.</p><div data-words></div></fieldset>
        <fieldset data-at="speed"><legend>السرعة</legend>${slide('pace', 'سرعة التمرير بين المشاهد', x.pace)}<p class="tpm-no" data-nogap hidden>هذا التصميم صفحة عادية بلا مشاهد مربوطة بالتمرير، فلا سرعة تمرير فيه.</p>${t0.opening && t0.opening !== 'none' ? slide('openPace', 'سرعة الافتتاحية بعد اللمس', x.openPace) : ''}</fieldset>
        <label class="fl" for="tpm_n" data-at="name">الاسم</label><input class="in" id="tpm_n" data-t="name" maxlength="40" value="${esc(x.name || f.name)}"><label class="fl" for="tpm_d">الوصف (لكل ألوانه)</label><textarea class="in" id="tpm_d" data-t="desc" maxlength="600">${esc(x.desc || f.desc)}</textarea>
        <fieldset><legend>المناسبات التي يظهر فيها</legend><div class="tpm-o">${Object.entries(Core.OCC).map(([k, o]) => `<label><input type="checkbox" data-oc="${k}"${occs(f).includes(k) ? ' checked' : ''}> ${esc(o.label)}</label>`).join('')}</div></fieldset>
        <fieldset><legend>العدّ التنازلي والمناسبات</legend>${f.st && TP.CARD_STS.includes(f.st) ? `<div class="tpm-v">${[[0, 'بدون كارد'], [1, 'بكارد']].map(([k, l]) => `<button type="button" class="btn sm${cards.has(f.st) === !!k ? ' pri' : ''}" data-card="${k}" aria-pressed="${cards.has(f.st) === !!k}">${l}</button>`).join('')}</div>` : '<p class="tpm-no">هذا التصميم مرسوم بشكل واحد، فلا خيار «بكارد أو بدون» فيه.</p>'}</fieldset>
        <fieldset data-at="color"><legend>الألوان${f.ids.length > 1 ? ' — «' + esc(TP.resolve(ver).name) + '»' : ''}</legend>${f.ids.length > 1 ? '<p class="note">لكل لون من ألوان التصميم تعديله. اختاروا اللون من فوق المعاينة.</p>' : ''}<div class="tpm-c"><label><input type="color" data-col="accent" value="${p.accent || t0.p.accent}"> اللون المميز</label>${dark ? '' : `<label><input type="color" data-col="bg" value="${p.bg || t0.p.bg}"> الخلفية</label>`}</div>${dark ? '<p class="tpm-no" data-fixed>خلفية هذا اللون الداكن جزء من مشهده المرسوم، فلا تُعدَّل من هنا.</p>' : ''}<div data-contrast></div>${f.st ? '<p class="note">اللون يغيّر النصوص والأزرار والزخارف. المشهد المرسوم نفسه وصورة المعرض يبقيان كما هما.</p>' : '<p class="note">صورة المعرض تبقى بألوانها الأصلية حتى تُصوَّر من جديد.</p>'}</fieldset>
        <fieldset data-at="font"><legend>الخطوط</legend><div class="row">${sel(big, big === 's' ? TP.FONTS_S : TP.FONTS_D, 'خط الأسماء والعناوين')}${sel('b', TP.FONTS_B, 'خط النص')}</div></fieldset>
        <div class="acts" style="margin-top:16px"><button type="button" class="btn sm" data-orig${own(f) ? '' : ' disabled'}>رجّع الأصل</button></div></div>`;
    }
    const seat = () => { const s = $('[data-slot]', L); (s && matchMedia('(max-width:1000px)').matches ? s : $('#tpmSide')).append(pv); };
    // the fixed words of the open design; they come in as the preview draws, so the list fills by itself and never under a finger that is typing
    let words = new Map(), theirs = [], base = {}, fill;
    const saw = (t, p) => { const x = t.replace(/\s+/g, ' '); if (words.has(t) || /^(من|كل|أن|في|ما|على|(ال)?(أحد|اثنين|إثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت))$/.test(t) || t.length < 2 || t.length > 300 || !/[\u0600-\u06FF]/.test(t) || /[\d٠-٩]/.test(t) || p.closest('[data-own],.wishes,time') || theirs.some(s => s === x || (x.length > 2 && s.includes(x)) || (s.length > 2 && x.includes(s)))) return;
      for (let e = p, i = 0; e && i < 5; e = e.parentElement, i++) { const w = e.textContent.replace(/\s+/g, ' ').trim(); if (w !== x && (words.has(w) || theirs.some(s => s === w || (w.length > 12 && s.includes(w))))) return; if (/^H[1-3]$/.test(e.nodeName)) { if (w !== x && !/ /.test(x)) return; break; } } // one word of a line that moves word by word
      words.set(t, kind(p)); clearTimeout(fill); fill = setTimeout(list0, 300); };
    function list0() {
      const box = $('[data-words]', L), f = G[open]; if (!box || !f) return; if (box.contains(document.activeElement)) { fill = setTimeout(list0, 1500); return; } const mine = of(f.id).say || {}, was = new Set($$('details[open]', box).map(x => x.dataset.k)), first = !box.children.length;
      Object.keys(mine).forEach(k => { if (!words.has(k)) words.set(k, 'x'); });
      box.innerHTML = KIND.map(([k, l]) => { const W0 = [...words].filter(x => x[1] === k).map(x => x[0]); return W0.length ? `<details data-k="${k}"${was.has(k) || (first && k === 'h') ? ' open' : ''}><summary>${l} (${W0.length})</summary>${W0.map(t => `<label><span>${esc(t)}</span><input class="in" maxlength="300" data-say-of="${esc(t)}" value="${esc(mine[t] || '')}" placeholder="${esc(t)}"></label>`).join('')}</details>` : ''; }).join('');
    }
    const learn = f => { words = new Map(); TP.setTpls(null); const o = HOME[f.id], pl = W.samplePayload(f.ids[0], o === 'wedding' ? '' : o); base = pl.data; theirs = strings([pl.data, pl.guest, pl.wishes, of(f.id).text]).map(s => s.replace(/\s+/g, ' ').trim()).filter(s => /[\u0600-\u06FF]/.test(s)); lay(); };
    let pvFor = '', gapT = 0;
    function show(play) {
      const f = G[open] || shown()[0]; pv.hidden = !f || (!open && matchMedia('(max-width:1000px)').matches); if (!f) return; if (!f.ids.includes(ver)) ver = f.ids[0]; lay(); const t = TP.resolve(ver);
      $('[data-vers]').innerHTML = f.ids.length < 2 ? '' : f.ids.map(i => `<button type="button" class="btn sm${i === ver ? ' pri' : ''}" data-ver="${i}" aria-pressed="${i === ver}">${esc(TP.byId(i).name)}</button>`).join('');
      const y = pvFor === ver ? P.scr.scrollTop : 0; pvFor = ver; if (!pv.hidden) { const o = home(f.id); P.show(W.samplePayload(ver, o === 'wedding' ? '' : o), t, { skipOpening: !play, seen: open ? saw : null }); clearInterval(gapT); let looks = 0; gapT = setInterval(() => { // the design before this one may still stand in the preview for a moment
        const gap = $('[data-nogap]', L), wi = P.scr.querySelector('.wi'); if (!gap || ++looks > 20) return clearInterval(gapT); if (!wi) return; const no = !wi.querySelector('[class*="-gap"]'); gap.hidden = !no; gap.previousElementSibling.hidden = no; }, 500); if (play) setTimeout(() => P.open(), 1500); else P.scr.scrollTop = y; }
      const c = $('[data-contrast]', L); if (c && (d.v[ver] || {}).p) contrastReport(c, t); else if (c) c.innerHTML = '';
    }
    let wait; const later = () => { clearTimeout(wait); wait = setTimeout(() => show(), 450); };
    const state = () => { $('[data-state]').textContent = dirty ? 'تعديلات لم تُحفظ بعد' : 'كل شيء محفوظ'; $('[data-save]').disabled = !dirty; };
    const chips = f => { const r = $(`.tpm[data-id="${f.id}"]`, L); if (!r) return; const x = document.createElement('ul'); const o = open; open = ''; x.innerHTML = row(f); open = o; $('.tpm-h>div', r).replaceWith($('.tpm-h>div', x)); const b = $('[data-orig]', r); if (b) b.disabled = !own(f); };
    const touch = () => { dirty = true; state(); if (G[open]) chips(G[open]); later(); };
    function draw(keep) {
      const S = shown(), y = scrollY; $('#tpmSide').append(pv); L.innerHTML = S.map(row).join(''); say(S.length === O.length ? `${O.length} تصميماً، الظاهر منها ${O.filter(f => !hid(f)).length}` : S.length ? `${S.length} من ${O.length} تصميماً` : 'لا تصميم يطابق هذا البحث'); seat(); state(); if (open) list0();
      if (keep) { const b = $(keep, L); if (b) { (b.disabled ? $('[data-open]', b.closest('.tpm')) : b).focus({ preventScroll: true }); } scrollTo(scrollX, y); }
    }
    const samples = () => $$('.tpm-wm i').forEach(i => { const m = window.WaadInvite.markTile(d.mark.text || $('[data-mt]').placeholder); i.style.backgroundImage = d.mark.on === false ? 'none' : m.url; i.style.backgroundSize = m.w + 'px ' + m.h + 'px'; });

    L.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) { const at = $(`[data-at="${g.dataset.go}"]`, L); at.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
      
      const b = e.target.closest('button'); if (!b || b.closest('#tpmPv')) return; const z = b.dataset;
      if (z.open) { const was = open === z.open; open = was ? '' : z.open; ver = was ? '' : G[open].ids[0]; if (!was) learn(G[open]); draw(`[data-open="${z.open}"]`); show(!was); if (!was) { const r = $(`.tpm[data-id="${open}"]`, L).getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .5) scrollBy(0, r.top - 12); } return; }
      if (z.eye) { put(z.eye, 'hide', !hid(G[z.eye])); if (O.every(hid)) { put(z.eye, 'hide', false); W.toast('يجب أن يبقى تصميم واحد ظاهراً على الأقل'); return; } dirty = true; draw(`[data-eye="${z.eye}"]`); return; }
      const k = z.top ? 'top' : z.up ? 'up' : z.dn ? 'dn' : '';
      if (k) { // past the next one in view, so a move is always visible under a filter too
        const id = z[k], o = order(), S = shown().map(f => f.id), i = S.indexOf(id), to = k === 'top' ? o[0] : S[i + (k === 'up' ? -1 : 1)]; o.splice(o.indexOf(id), 1);
        if (to && to !== id) o.splice(o.indexOf(to) + (k === 'dn' ? 1 : 0), 0, id); else if (k === 'up') o.unshift(id); else o.push(id);
        d.order = O.every((f, j) => f.id === o[j]) ? [] : o; dirty = true; draw(`[data-${k}="${id}"]`); const r = $(`.tpm[data-id="${id}"]`, L).getBoundingClientRect(); if (k !== 'top' && (r.top < 60 || r.bottom > innerHeight - 80)) scrollBy(0, r.top - innerHeight / 3); say(`«${name(G[id])}» صار ${order().indexOf(id) + 1} من ${O.length}`); return;
      }
      const f = G[open]; if (!f) return;
      if (z.card) { cards[z.card === '1' ? 'add' : 'delete'](f.st); dirty = true; draw(`[data-card="${z.card}"]`); show(); const c = P.scr; setTimeout(() => { const s = c.querySelector('.wi [data-s=countdown]'); if (s && c.isConnected) c.scrollTop = s.offsetTop; }, 900); }
      else if ('orig' in z) { if (!confirm('إرجاع «' + name(f) + '» إلى أصله؟ يعود اسمه ووصفه ومناسباته وكتاباته وسرعته وألوانه وخطوطه، ويظهر في المعرض. ترتيبه يبقى.')) return; delete d.f[f.id]; f.ids.forEach(i => delete d.v[i]); if (f.st) cards.delete(f.st); dirty = true; draw(`[data-open="${f.id}"]`); show(); }
    });
    L.addEventListener('input', e => {
      const i = e.target, f = G[open], z = i.dataset; if (!f || i.closest('#tpmPv')) return; const id = f.id;
      if (z.t) { const v = i.value.trim(); put(id, z.t, v === f[z.t] ? '' : v); }
      else if (z.x) { const t = Object.assign({}, of(id).text); if (i.value.trim()) t[z.x] = i.value; else delete t[z.x]; put(id, 'text', Object.keys(t).length ? t : undefined); }
      else if ('sayOf' in z) { const t = Object.assign({}, of(id).say), v = i.value.trim(); if (v && v !== z.sayOf) t[z.sayOf] = v; else delete t[z.sayOf]; put(id, 'say', Object.keys(t).length ? t : undefined); }
      else if (z.pace) { const v = +i.value; put(id, z.pace, v === 1 ? undefined : v); $('output', i.parentNode).textContent = paceT(v); }
      else if (z.oc) { const l = $$('[data-oc]:checked', L).map(x => x.dataset.oc); if (!l.length) { i.checked = true; W.toast('اختاروا مناسبة واحدة على الأقل، أو أخفوا التصميم'); return; } put(id, 'occ', l.join() === OCC0[id].join() ? undefined : l); }
      else if (z.font) { const t = Object.assign({}, of(id).f); if (i.value) t[z.font] = i.value; else delete t[z.font]; put(id, 'f', Object.keys(t).length ? t : undefined); }
      else if (z.col) { const p = Object.assign({}, (d.v[ver] || {}).p); if (i.value.toLowerCase() === f.t[ver].p[z.col].toLowerCase()) delete p[z.col]; else p[z.col] = i.value; if (Object.keys(p).length) d.v[ver] = { p }; else delete d.v[ver]; }
      else return; touch();
    });
    pv.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.ver) { ver = b.dataset.ver; draw(); show(); const n = $(`[data-ver="${ver}"]`); if (n) n.focus({ preventScroll: true }); } else if ('play' in b.dataset) show(true); });
    const bar = $('.tpm-bar'); bar.addEventListener('input', e => { const z = e.target.dataset; if ('q' in z) q = e.target.value; else if ('occ' in z) occ = e.target.value; else stat = e.target.value; open = ''; draw(); show(); });
    $('#tpmM').addEventListener('input', e => { if ('mon' in e.target.dataset) d.mark.on = e.target.checked; else d.mark.text = e.target.value.trim(); dirty = true; state(); samples(); });

    // leaving with unsaved work: the browser's own question for a closed tab, ours for a link or the back button
    const here = location.hash, unload = e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    const go = () => { if (location.hash === here) return true; if (dirty && !confirm('عندكم تعديلات لم تُحفظ. هل تتركون الصفحة من دون حفظ؟')) { history.pushState(null, '', here); return false; } dirty = false; away(); return true; };
    const fit = matchMedia('(max-width:1000px)'), turn = () => { seat(); show(); };
    away = () => { away = null; clearTimeout(wait); clearTimeout(fill); clearInterval(gapT); removeEventListener('beforeunload', unload); window.WaadLeave = null; fit.removeEventListener('change', turn); const own = window.WAAD_TPLS || {}, s = W.settings; TP.setTpls(s.tpls || window.WAAD_TPLS); TP.setCards(s.cards || own.cards); };
    addEventListener('beforeunload', unload); window.WaadLeave = go; fit.addEventListener('change', turn);

    async function save(tpls, list) {
      try { await API.call('saveSettings', Object.assign(await API.call('getSettings', {}), { tpls, cards: list })); st.tpls = tpls; st.cards = list; await W.reloadPublic(); dirty = false; state(); return true; }
      catch (x) { W.toast(/quota/i.test(x.message) ? 'مساحة المتصفح امتلأت، فلم يُحفظ التعديل' : x.message); return false; }
    }
    const list = () => TP.CARD_STS.filter(k => cards.has(k));
    $('[data-save]').addEventListener('click', async () => { if (await save(out(), list())) W.toast(local ? 'حُفظ في هذا المتصفح. نزّلوا الملف وأرسلوه لينشر لكل الزوار' : 'تم الحفظ. الموقع محدّث'); });
    $('[data-down]').addEventListener('click', () => { W.download('templates.config.json', JSON.stringify(Object.assign(out(), { cards: list() }), null, 2) + '\n', 'application/json'); if (dirty) W.toast('الملف فيه ما على الشاشة، والتعديلات لم تُحفظ بعد'); });
    $('[data-all]').addEventListener('click', () => { if (!confirm('إرجاع كل التصاميم والترتيب والعلامة المائية إلى الأصل؟ لا يُحفظ قبل «حفظ».')) return; d = blank(); cards = new Set(); open = ver = ''; dirty = true; $('[data-mon]').checked = true; $('[data-mt]').value = ''; samples(); draw(); show(); });
    const drop = $('[data-drop]'); if (drop) drop.addEventListener('click', async () => { if (!confirm('حذف تعديلات القوالب المحفوظة في هذا المتصفح والرجوع إلى ما يراه الزوار؟')) return; if (await save(null, null)) page(shell, contrastReport); });
    samples(); draw(); show();
  }
  window.WaadAdminTemplates = { page };
})();

;
/* Waad customise page: after choosing a template the customer fills in their invitation step by step
   and sees it live in a phone. The draft stays on their device until they send the order. */
(function () {
  'use strict';
  const Core = window.WaadCore, TP = window.WaadTemplates, INV = window.WaadInvite, API = window.WaadAPI;
  const clone = o => JSON.parse(JSON.stringify(o));
  const get = (o, p) => p.split('.').reduce((x, k) => (x == null ? x : x[k]), o);
  const set = (o, p, v) => { const ks = p.split('.'); let x = o; ks.slice(0, -1).forEach(k => { if (x[k] == null) x[k] = {}; x = x[k]; }); x[ks[ks.length - 1]] = v; };
  const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };

  const STEPS = [['names', 'الأسماء'], ['when', 'الموعد والمكان'], ['photos', 'الصور'], ['look', 'الألوان والخط'], ['words', 'الكلمات'], ['send', 'الإرسال']];
  const ACCENTS = [['#A9824E', 'ذهبي'], ['#8C2433', 'خمري'], ['#D9535A', 'مرجاني'], ['#C98A9B', 'وردي'], ['#66724F', 'زيتي'], ['#2D3A2A', 'أخضر غامق'], ['#4A7BA8', 'أزرق'], ['#7A5A8C', 'موف']];
  const BGS = [['#FFFFFF', 'أبيض'], ['#F6F0E6', 'كريمي'], ['#F7EFEF', 'وردي فاتح'], ['#F2F4EE', 'أخضر فاتح'], ['#EEF2F6', 'سماوي فاتح']];
  const MAX_PHOTOS = 6;

  // shrink a photo on the device before keeping it (the order sends it on)
  function shrink(file, max) {
    return new Promise((ok, bad) => {
      if (!/^image\/(jpeg|png|webp|heic|heif)/.test(file.type)) return bad(new Error('اختاروا صورة JPG أو PNG'));
      const r = new FileReader();
      r.onerror = () => bad(new Error('تعذّرت قراءة الصورة'));
      r.onload = () => {
        const i = new Image();
        i.onerror = () => bad(new Error('هذه الصورة غير مدعومة، جرّبوا صورة JPG'));
        i.onload = () => {
          const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas');
          c.width = Math.round(i.width * k); c.height = Math.round(i.height * k);
          c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
          ok(c.toDataURL('image/jpeg', .8));
        };
        i.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }

  function page(app, id, q) {
    const W = window.Waad, { esc, $, $$ } = W;
    const tpl0 = W.tplOf(id);
    if (!tpl0 || tpl0.off || tpl0.id !== id && !W.allTemplates().some(t => t.id === id)) { location.replace('#/templates'); return; }
    const KEY = 'waad-design-' + id;
    const occQ = Core.OCC[q.get('o')] ? q.get('o') : '';
    const fresh = () => {
      const d = Core.blankInvite(id); TP.applyDefaults(d, W.tplOf(id));
      const o0 = occQ || W.homeOcc(id); if (o0 && o0 !== 'wedding') Core.applyOccasion(d, o0); Core.tplTexts(TP.tpls, d);
      d.overrides = {}; d.photos = (d.photos || []).filter(u => !/^img\/demo\//.test(u));
      return d;
    };
    let cur, step = 0, sent = false, order = { phone: '', city: '', notes: '', package: q.get('p') || 'invite' };
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.d && s.d.events) { cur = s.d; step = Math.min(s.step || 0, STEPS.length - 1); order = Object.assign(order, s.order); } } catch (e) {}
    if (!cur) cur = fresh();
    if (occQ && occQ !== Core.occOf(cur)) Core.applyOccasion(cur, occQ);
    if (Core.occOf(cur) === 'project' && !cur.project) Core.setMajor(cur, 'arch');
    cur.template = id; cur.overrides = cur.overrides || {};

    let done = false;
    const save = () => {
      if (done) return;
      const s = { d: cur, step, order, at: Date.now() };
      try { localStorage.setItem(KEY, JSON.stringify(s)); }
      catch (e) { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({}, s, { d: Object.assign({}, cur, { photos: [] }) }))); } catch (x) {} }
    };

    document.title = 'صمّموا دعوتكم — ' + tpl0.name;
    app.innerHTML = W.NAV() + `<section class="cz"><div class="wrap cz-wrap">
      <div class="cz-main">
        <div class="cz-head"><a class="cz-back" href="#/templates">← كل القوالب</a><h1>صمّموا دعوتكم</h1><p class="muted">قالب «${esc(tpl0.name)}». اكتبوا تفاصيلكم وشوفوا الدعوة تتغير أمامكم. كل شيء يُحفظ على جهازكم حتى ترسلوا الطلب.</p></div>
        <ol class="cz-steps" role="tablist">${STEPS.map(([k, l], i) => `<li><button type="button" role="tab" data-go="${i}"><b>${i + 1}</b><span>${l}</span></button></li>`).join('')}</ol>
        <div class="cz-bar"><i></i></div>
        <form class="cz-form form" novalidate autocomplete="on"></form>
        <div class="cz-nav"><button type="button" class="btn" data-prev>السابق</button><button type="button" class="cz-fab btn" data-fs>معاينة دعوتي</button><button type="button" class="btn pri" data-next>التالي</button></div>
      </div>
      <aside class="cz-side"><div class="cz-sticky"><div id="czPhone"></div><div class="acts"><button type="button" class="btn sm" data-replay>شاهدوا الافتتاحية</button></div><p class="note" data-demo-note></p></div></aside>
    </div></section>
    <div class="cz-full" hidden><div class="cz-fbar"><span>معاينة دعوتكم</span><button type="button" class="btn sm" data-fsclose>رجوع للتعديل</button></div><div class="inv-root"></div></div>` + W.FOOT();
    W.revealSite(app);

    const form = $('.cz-form'), P = W.phone($('#czPhone'));
    const isPair = () => Core.OCC[Core.occOf(cur)].pair;

    // ---------- preview ----------
    function payload() {
      const occ = Core.occOf(cur);
      const pl = W.samplePayload(id, occ);
      const sampleImgs = pl.data.photos || [];
      pl.data = clone(cur);
      const demo = !cur.photos.length && sampleImgs.length && (isPair() || (occ === 'project' && cur.project.major === 'arch'));
      if (demo) pl.data.photos = sampleImgs;
      $('[data-demo-note]').textContent = demo ? 'الصور في المعاينة تجريبية، وتتبدّل بصوركم لما ترفعوها.' : 'المعاينة تتحدث وأنتم تكتبون.';
      return pl;
    }
    const tpl = () => W.tplOf(id, cur.overrides);
    const preview = withOpening => {
      if (innerWidth < 980) return; // phones: the preview opens on demand
      lastPl = payload(); P.show(lastPl, tpl(), { skipOpening: !withOpening, mark: W.markText() }); markPhotos(P.scr);
    };
    const later = debounce(() => { preview(false); save(); }, 450);
    function full() {
      const box = $('.cz-full'); box.hidden = false; document.body.classList.add('cz-lock');
      lastPl = payload(); markPhotos(box);
      INV.render(box.querySelector('.inv-root'), lastPl, tpl(), { preview: true, mark: W.markText(), onRsvp: async a => { W.toast('هذه معاينة: الرد لا يُحفظ'); return { rsvp: a }; }, onWish: async () => { W.toast('هذه معاينة'); } });
    }
    function closeFull() { const box = $('.cz-full'); box.hidden = true; box.querySelector('.inv-root').innerHTML = ''; window.WaadFX.closeOpening(); document.body.classList.remove('cz-lock'); }

    function roleOf(i) { return TP.photoRole(W.tplOf(id), i, cur).replace('(تظهر مع ملاحظة لباس الرجال)', '(اكتبوه في «الكلمات» لتظهر)').replace('(تظهر مع ملاحظة لباس السيدات)', '(اكتبوه في «الكلمات» لتظهر)'); }

    // which photo of the payload an image in the preview shows
    function photoAt(img, pl) { const src = img.getAttribute('src'); return (pl.data.photos || []).indexOf(src); }
    let lastPl = null, repIdx = null;
    const picker = document.createElement('input'); picker.type = 'file'; picker.accept = 'image/*'; picker.hidden = true; app.appendChild(picker);
    picker.addEventListener('change', async () => {
      if (!picker.files.length) return;
      try {
        const u = await shrink(picker.files[0], 1400);
        if (repIdx != null && cur.photos[repIdx]) cur.photos[repIdx] = u; else if (cur.photos.length < MAX_PHOTOS) cur.photos.push(u); else W.toast('أقصى عدد ' + MAX_PHOTOS + ' صور');
        W.toast('تم تبديل الصورة');
      } catch (x) { W.toast(x.message); }
      picker.value = ''; draw(); preview(false); if (!$('.cz-full').hidden) full();
    });
    // a click on a photo inside the preview replaces it
    function photoClicks(root) {
      root.addEventListener('click', e => {
        const img = e.target.closest('img'); if (!img || !lastPl || img.closest('.op')) return;
        const k = photoAt(img, lastPl); if (k < 0) return;
        e.preventDefault(); e.stopPropagation();
        repIdx = cur.photos.length ? k : null; picker.click();
      }, true);
    }
    function markPhotos(root) {
      setTimeout(() => { if (!lastPl) return; root.querySelectorAll('img').forEach(img => { const k = photoAt(img, lastPl); if (k >= 0) { img.classList.add('cz-img'); img.title = 'اضغطوا لتبديل هذه الصورة'; } }); }, 60);
    }
    function where(i) {
      if (innerWidth < 980) full(); else if (!lastPl) lastPl = payload();
      const u = (lastPl.data.photos || [])[i]; if (!u) return;
      const go = root => { const img = [...root.querySelectorAll('img')].find(x => x.getAttribute('src') === u); if (!img) { W.toast('هذه الصورة لا تظهر في هذا القالب'); return; } img.scrollIntoView({ block: 'center', behavior: 'smooth' }); img.classList.remove('cz-flash'); void img.offsetWidth; img.classList.add('cz-flash'); };
      if (innerWidth < 980) setTimeout(() => go($('.cz-full')), 400); else go(P.scr);
    }

    // ---------- fields ----------
    const txt = (p, l, o) => `<label class="fl" for="z_${p}">${l}</label><input class="in" id="z_${p}" data-p="${p}" value="${esc(get(cur, p) || '')}"${o || ''}>`;
    const area = (p, l, o) => `<label class="fl" for="z_${p}">${l}</label><textarea class="in" id="z_${p}" data-p="${p}"${o || ''}>${esc(get(cur, p) || '')}</textarea>`;
    const ofield = (k, l, o) => `<label class="fl" for="zo_${k}">${l}</label><input class="in" id="zo_${k}" data-o="${k}" value="${esc(order[k] || '')}"${o || ''}>`;

    const V = {
      names() {
        const occ = Core.occOf(cur), o = Core.OCC[occ], wed = occ === 'wedding' || occ === 'engagement' || occ === 'katb';
        return `<h2 class="cz-t">لمين الدعوة؟</h2>
          <label class="fl">المناسبة</label><div class="cz-chips" role="radiogroup">${Object.entries(Core.OCC).map(([k, x]) => `<button type="button" role="radio" aria-checked="${k === occ}" class="cz-chip${k === occ ? ' on' : ''}" data-occ="${k}">${esc(x.label)}</button>`).join('')}</div>
          ${o.pair ? `<div class="row"><div>${txt('bride', wed ? 'اسم العروس' : occ === 'reveal' ? 'اسم الأم' : 'الاسم الأول', ' required maxlength="60"')}</div><div>${txt('groom', wed ? 'اسم العريس' : occ === 'reveal' ? 'اسم الأب' : 'الاسم الثاني', ' maxlength="60"')}</div></div>` : txt('bride', occ === 'project' ? 'اسمك أو اسم الفريق' : 'الاسم', ' required maxlength="60"')}
          ${occ === 'project' ? `<label class="fl">التخصّص (يحدّد المجسّم على المكتب)</label><div class="cz-chips" role="radiogroup" aria-label="التخصّص">${Object.entries(Core.MAJORS).map(([k, x]) => `<button type="button" role="radio" aria-checked="${k === cur.project.major}" class="cz-chip${k === cur.project.major ? ' on' : ''}" data-major="${k}">${esc(x.label)}</button>`).join('')}</div>
          ${txt('project.title', 'عنوان المشروع', ' maxlength="160"')}${txt('project.uni', 'الكلية أو الجامعة', ' maxlength="100"')}${area('project.summary', 'المشروع بسطرين', ' maxlength="600" rows="3"')}
          <div class="row"><div>${area('project.team', 'أعضاء الفريق (كل اسم بسطر)', ' maxlength="600" rows="3"')}</div><div>${area('project.committee', 'لجنة المناقشة (كل اسم بسطر)', ' maxlength="600" rows="3"')}</div></div>${txt('project.supervisor', 'المشرف', ' maxlength="100"')}` : ''}
          ${txt('hosts', 'سطر الترحيب بالعائلات', ' maxlength="200" placeholder="تتشرف عائلتا …"')}
          ${txt('intro', 'جملة الدعوة', ' maxlength="200"')}
          <p class="note">الأسماء تظهر كبيرة في واجهة الدعوة. اكتبوها كما تحبون أن يقرأها الضيوف.</p>`;
      },
      when() {
        const ev = cur.events || [];
        return `<h2 class="cz-t">متى وأين؟</h2>
          ${ev.map((e, i) => `<div class="cz-card"><div class="cz-ch"><b>${ev.length > 1 ? 'المناسبة ' + (i + 1) : 'المناسبة'}</b>${ev.length > 1 ? `<button type="button" class="btn sm ghost" data-rm="events.${i}">حذف</button>` : ''}</div>
            ${txt(`events.${i}.name`, 'اسمها', ' maxlength="60" placeholder="حفل الزفاف، كتب الكتاب، الحنّة…"')}
            <div class="row"><div>${txt(`events.${i}.date`, 'التاريخ', ' type="date"')}</div><div>${txt(`events.${i}.time`, 'الساعة', ' type="time"')}</div></div>
            ${txt(`events.${i}.venue`, 'المكان', ' maxlength="100" placeholder="اسم القاعة أو البيت"')}
            ${txt(`events.${i}.address`, 'العنوان', ' maxlength="160" placeholder="المدينة، الشارع"')}
            ${txt(`events.${i}.map`, 'رابط الموقع على خرائط Google (اختياري)', ' dir="ltr" inputmode="url" placeholder="https://maps.app.goo.gl/…"')}</div>`).join('')}
          ${ev.length < 4 ? '<button type="button" class="btn sm" data-add="events">+ أضيفوا مناسبة ثانية</button>' : ''}
          <div class="cz-card">${txt('rsvpDeadline', 'آخر موعد لتأكيد الحضور', ' type="date"')}<p class="note">بعد هذا التاريخ يظهر للضيوف أن الردود أُغلقت.</p></div>`;
      },
      photos() {
        const ph = cur.photos || [], t0 = W.tplOf(id);
        const n = Math.max(ph.length + (ph.length < MAX_PHOTOS ? 1 : 0), Math.min(MAX_PHOTOS, 4));
        const slot = i => {
          const u = ph[i], role = roleOf(i);
          if (u) return `<figure class="cz-slot"><b class="no">${i + 1}</b><img src="${esc(u)}" alt="صورة ${i + 1}: ${esc(role)}"><figcaption>${esc(role)}</figcaption>
            <div class="cz-pacts"><label class="cz-pbtn" title="بدّلوا هذه الصورة"><input type="file" accept="image/*" data-rep="${i}" hidden>بدّل</label>${i > 0 ? `<button type="button" class="cz-pbtn" data-mv="${i}:-1" aria-label="قدّموا الصورة ${i + 1}">→</button>` : ''}${i < ph.length - 1 ? `<button type="button" class="cz-pbtn" data-mv="${i}:1" aria-label="أخّروا الصورة ${i + 1}">←</button>` : ''}<button type="button" class="cz-pbtn" data-where="${i}">وين؟</button><button type="button" class="cz-pbtn x" data-rm="photos.${i}" aria-label="حذف الصورة ${i + 1}">✕</button></div></figure>`;
          if (i === ph.length) return `<label class="cz-add cz-slot"><b class="no">${i + 1}</b><input type="file" accept="image/*" multiple data-up hidden><span>+</span><small>${esc(role)}</small></label>`;
          return `<div class="cz-add cz-slot off"><b class="no">${i + 1}</b><small>${esc(role)}</small></div>`;
        };
        return `<h2 class="cz-t">صوركم</h2>
          <p class="muted">حتى ${MAX_PHOTOS} صور، وكل خانة لها مكان في القالب${t0.layout === 'luxe' ? '' : ' (هذا القالب يعرض الصور في معرض الصور)'}. رتّبوها بالأسهم، أو بدّلوا أي صورة.${isPair() ? '' : Core.occOf(cur) === 'project' ? ' أضيفوا صور المشروع: مخططات، نموذج، أو لقطات من الشغل.' : ' هذه المناسبة تبدو أجمل بلا صور، والصور اختيارية.'}</p>
          <div class="cz-photos">${Array.from({ length: n }, (_, i) => slot(i)).join('')}</div>
          <p class="note">وتقدرون تضغطوا على أي صورة داخل المعاينة لتبدّلوها مباشرة. نصغّر الصور على جهازكم قبل الإرسال حتى تفتح الدعوة بسرعة عند الضيوف.</p>`;
      },
      look() {
        const t0 = W.tplOf(id), ov = cur.overrides, acc = (ov.p && ov.p.accent) || t0.p.accent, bg = (ov.p && ov.p.bg) || t0.p.bg, fs = (ov.f && ov.f.s) || t0.f.s || t0.f.d, op = ov.opening || t0.opening;
        const nm = isPair() ? `${cur.bride || 'لين'} & ${cur.groom || 'كريم'}` : (cur.bride || 'جود');
        const sw = (list, kind, curV, first) => [[first, 'ألوان القالب']].concat(list.filter(([c]) => c.toLowerCase() !== first.toLowerCase())).map(([c, l]) => `<button type="button" class="cz-sw${c.toLowerCase() === curV.toLowerCase() ? ' on' : ''}" data-${kind}="${c}" style="--c:${c}" aria-label="${l}" title="${l}"></button>`).join('');
        const fam = TP.familyOf(id), vs = fam.members.filter(m => W.allTemplates().some(t => t.id === m));
        const verHtml = vs.length > 1 ? `<label class="fl">نسخ «${esc(fam.name)}» اللونية</label><div class="cz-vers">${vs.map(m => { const t = W.tplOf(m); return `<button type="button" class="cz-ver${m === id ? ' on' : ''}" data-ver="${esc(m)}" aria-pressed="${m === id}"><i style="--a:${esc(t.p.accent)};--b:${esc(t.p.bg)}"></i>${esc(t.name)}</button>`; }).join('')}</div><p class="note">تنتقل كتاباتكم وصوركم معكم للنسخة الجديدة.</p>${id === 'hilal' || id === 'hilalmaghrib' ? '<p class="note">دعوتكم على السحور؟ اختاروا «هِلال السَّحَر»، فنصّها وبرنامجها للسحور.</p>' : ''}` : '';
        const boxHtml = TP.hasCards(t0) ? `<label class="fl">عرض العدّ التنازلي والمناسبات</label><div class="cz-vers">${[[false, 'بدون كارد'], [true, 'بكارد']].map(([v, l]) => `<button type="button" class="cz-ver${!!ov.boxed === v ? ' on' : ''}" data-boxed="${v ? 1 : ''}" aria-pressed="${!!ov.boxed === v}">${l}</button>`).join('')}</div>` : '';
        return `<h2 class="cz-t">الألوان والخط</h2>${verHtml}${boxHtml}
          <label class="fl">اللون المميز (الأزرار والزخارف)</label><div class="cz-sws">${sw(ACCENTS, 'acc', acc, t0.p.accent)}<label class="cz-sw cz-pick" title="لون آخر"><input type="color" value="${esc(acc)}" data-accpick aria-label="اختاروا لوناً آخر"></label></div>
          ${t0.dark ? '' : `<label class="fl">لون الخلفية</label><div class="cz-sws">${sw(BGS, 'bg', bg, t0.p.bg)}</div>`}
          <label class="fl">خط الأسماء</label><div class="cz-fonts">${TP.FONTS_S.concat(TP.FONTS_S.includes(t0.f.s || t0.f.d) ? [] : [t0.f.s || t0.f.d]).map(f => `<button type="button" class="cz-font${f === fs ? ' on' : ''}" data-font="${esc(f)}" style="font-family:'${esc(f)}',serif">${esc(nm)}</button>`).join('')}</div>
          <label class="fl" for="zOpen">افتتاحية الدعوة (أول ما يراه الضيف)</label><select class="in" id="zOpen" data-open>${Object.entries(TP.OPENINGS).map(([k, l]) => `<option value="${esc(k)}"${k === op ? ' selected' : ''}>${esc(l)}${k === t0.opening ? ' (افتتاحية القالب)' : ''}</option>`).join('')}</select>
          <div class="acts" style="margin-top:14px"><button type="button" class="btn sm" data-replay>شاهدوا الافتتاحية</button><button type="button" class="btn sm ghost" data-resetlook>رجوع لشكل القالب</button></div>`;
      },
      words() {
        const sc = cur.schedule || [];
        return `<h2 class="cz-t">كلماتكم</h2>
          ${area('welcome', 'كلمة ترحيب للضيوف', ' maxlength="400" rows="3"')}
          <label class="cz-check"><input type="checkbox" data-p="showVerse"${cur.showVerse !== false ? ' checked' : ''}> إظهار آية أو عبارة في الدعوة</label>
          ${cur.showVerse !== false ? area('verse', 'الآية أو العبارة', ' maxlength="400" rows="2"') : ''}
          ${isPair() ? area('story', 'قصتكم باختصار (اختياري)', ' maxlength="1500" rows="4" placeholder="كيف تعرّفتم، أو جملة تحبونها…"') : ''}
          ${area('dress.text', 'ملاحظة اللباس (اختياري)', ' maxlength="300" rows="2"')}
          ${W.tplOf(id).layout === 'luxe' && !W.tplOf(id).st ? `<div class="row"><div>${area('dress.men', 'لباس الرجال (اختياري)', ' maxlength="200" rows="2"')}</div><div>${area('dress.women', 'لباس السيدات (اختياري)', ' maxlength="200" rows="2"')}</div></div><p class="note">بجانب كل واحدة تظهر صورة من صوركم (الصورة 3 و4).</p>` : ''}
          <label class="fl">برنامج الحفل</label>${sc.map((s, i) => `<div class="cz-sch"><input class="in" type="time" data-p="schedule.${i}.time" value="${esc(s.time || '')}" aria-label="وقت الفقرة ${i + 1}"><input class="in" data-p="schedule.${i}.text" value="${esc(s.text || '')}" maxlength="80" aria-label="الفقرة ${i + 1}"><button type="button" class="btn sm ghost" data-rm="schedule.${i}" aria-label="حذف الفقرة">✕</button></div>`).join('')}
          ${sc.length < 10 ? '<button type="button" class="btn sm" data-add="schedule">+ فقرة</button>' : ''}
          <label class="fl">أسئلة الضيوف (اختياري)</label><p class="note" style="margin-top:0">أجوبة قصيرة على ما يسأله الضيوف عادةً: الأطفال، المواقف، وقت الوصول، الهدايا…</p>
          ${(cur.faq || []).map((f, i) => `<div class="cz-card cz-faq"><div class="cz-ch"><b>سؤال ${i + 1}</b><button type="button" class="btn sm ghost" data-rm="faq.${i}">حذف</button></div><input class="in" data-p="faq.${i}.q" value="${esc(f.q || '')}" maxlength="120" placeholder="السؤال" aria-label="السؤال ${i + 1}"><textarea class="in" data-p="faq.${i}.a" maxlength="400" rows="2" placeholder="الجواب" aria-label="جواب السؤال ${i + 1}">${esc(f.a || '')}</textarea></div>`).join('')}
          ${(cur.faq || []).length < 8 ? '<button type="button" class="btn sm" data-add="faq">+ سؤال</button>' : ''}
          ${Core.occOf(cur) === 'project' ? `<label class="fl">مراحل المشروع (تظهر والمجسّم يُبنى)</label>${[['idea', 'الفكرة'], ['research', 'البحث'], ['build', 'التنفيذ'], ['result', 'النتيجة']].map(([k, l]) => txt('project.' + k, l, ' maxlength="200"')).join('')}` : ''}
          ${area('closing', 'جملة الختام', ' maxlength="300" rows="2"')}
          <div class="row"><div>${txt('contact.name', 'اسم للتواصل (يظهر للضيوف)', ' maxlength="60"')}</div><div>${txt('contact.phone', 'رقمه', ' dir="ltr" type="tel" maxlength="40"')}</div></div>`;
      },
      send() {
        const pk = W.settings.packages || [], ev = (cur.events || [])[0] || {};
        if (sent) return sent;
        return `<h2 class="cz-t">جاهزين؟</h2>
          <div class="cz-sum"><div>${W.thumb(id, isPair() ? [cur.bride, cur.groom] : [cur.bride, ''])}</div><ul>
            <li><span>الأسماء</span><b>${esc(Core.namesOf(cur, ' و') || '—')}</b></li>
            <li><span>المناسبة</span><b>${esc(Core.OCC[Core.occOf(cur)].label)}${(cur.events || []).length > 1 ? ' · ' + cur.events.length + ' مناسبات' : ''}</b></li>
            <li><span>التاريخ</span><b>${esc(ev.date ? W.fmtDate(ev.date) : '—')}</b></li>
            <li><span>المكان</span><b>${esc(ev.venue || '—')}</b></li>
            <li><span>الصور</span><b>${(cur.photos || []).length || 'بدون صور'}</b></li>
            <li><span>القالب</span><b>${esc(tpl0.name)}</b></li></ul></div>
          <div class="row"><div><label class="fl" for="zo_package">الباقة</label><select class="in" id="zo_package" data-o="package">${pk.map(x => `<option value="${esc(x.id)}"${order.package === x.id ? ' selected' : ''}>${esc(x.name)} · ${esc(W.settings.currency)}${esc(x.price)}</option>`).join('')}</select></div>
          <div>${ofield('phone', 'رقم واتساب للتواصل', ' type="tel" inputmode="tel" dir="ltr" placeholder="+962 7…" required autocomplete="tel"')}</div></div>
          ${ofield('city', 'المدينة', ' placeholder="عمّان، الرياض، دبي…" autocomplete="address-level2"')}
          <label class="fl" for="zo_notes">ملاحظات لفريقنا (اختياري)</label><textarea class="in" id="zo_notes" data-o="notes" maxlength="1000" rows="2" placeholder="دعوة خاصة للنساء، موسيقى معينة…">${esc(order.notes || '')}</textarea>
          <p class="note">نراجع دعوتكم ونتواصل معكم على واتساب خلال يوم عمل لتأكيد التفاصيل. ما في دفع الآن. بإرسال الطلب توافقون على أن نتواصل معكم على هذا الرقم بخصوص الدعوة فقط.</p>
          <div class="err" role="alert"></div><button type="button" class="btn pri cz-submit" data-submit>إرسال الطلب</button>`;
      }
    };

    function draw(focus) {
      const k = STEPS[step][0];
      form.innerHTML = V[k]();
      $$('.cz-steps button').forEach((b, i) => { b.classList.toggle('on', i === step); b.classList.toggle('done', i < step); b.setAttribute('aria-selected', i === step); });
      $('.cz-bar i').style.width = ((step + 1) / STEPS.length * 100) + '%';
      $('[data-prev]').style.visibility = step ? 'visible' : 'hidden';
      $('[data-next]').hidden = step === STEPS.length - 1;
      $('[data-next]').textContent = step === STEPS.length - 2 ? 'المراجعة والإرسال' : 'التالي';
      if (focus) { const h = $('.cz-steps'); const y = h.getBoundingClientRect().top + scrollY - 90; if (scrollY > y) scrollTo({ top: y, behavior: 'smooth' }); }
      save();
    }
    function go(i) {
      if (i > step && step === 0 && !String(cur.bride || '').trim()) { W.toast('اكتبوا الاسم أولاً'); const n = $('#z_bride'); if (n) n.focus(); return; }
      step = Math.max(0, Math.min(STEPS.length - 1, i)); draw(true);
      const on = $('.cz-steps .on'), bar = $('.cz-steps'); if (on && bar && bar.scrollWidth > bar.clientWidth) { const a = on.getBoundingClientRect(), c = bar.getBoundingClientRect(); bar.scrollBy({ left: (a.left + a.width / 2) - (c.left + c.width / 2), behavior: 'smooth' }); }
    }

    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('input', e => {
      const i = e.target;
      if (i.dataset.o) { order[i.dataset.o] = i.value; save(); return; }
      if (i.dataset.accpick !== undefined) { cur.overrides.p = Object.assign({}, cur.overrides.p, { accent: i.value }); $$('.cz-sw[data-acc]').forEach(b => b.classList.remove('on')); later(); return; }
      if (!i.dataset.p) return;
      set(cur, i.dataset.p, i.type === 'checkbox' ? i.checked : i.value);
      if (i.dataset.p === 'showVerse') { draw(); preview(false); return; }
      later();
    });
    form.addEventListener('change', async e => {
      const f = e.target;
      if (f.dataset.open !== undefined) { cur.overrides.opening = f.value === W.tplOf(id).opening ? undefined : f.value; save(); preview(true); setTimeout(() => P.open(), 1700); return; }
      if (f.dataset.o) { order[f.dataset.o] = f.value; save(); return; }
      if (f.dataset.rep !== undefined && f.files.length) { try { cur.photos[+f.dataset.rep] = await shrink(f.files[0], 1400); } catch (x) { W.toast(x.message); } draw(); preview(false); return; }
      if (f.dataset.up === undefined || !f.files.length) return;
      const room = MAX_PHOTOS - cur.photos.length, files = [...f.files].slice(0, room);
      if (f.files.length > room) W.toast('أقصى عدد ' + MAX_PHOTOS + ' صور');
      for (const file of files) {
        try { cur.photos.push(await shrink(file, 1400)); } catch (x) { W.toast(x.message); }
      }
      draw(); preview(false);
    });
    form.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.occ) { Core.applyOccasion(cur, b.dataset.occ); draw(); preview(false); return; }
      if (b.dataset.major) { Core.setMajor(cur, b.dataset.major); draw(); preview(false); return; }
      if (b.dataset.rm) { const ks = b.dataset.rm.split('.'), idx = +ks.pop(); get(cur, ks.join('.')).splice(idx, 1); draw(); preview(false); return; }
      if (b.dataset.add === 'events') { const last = cur.events[cur.events.length - 1] || {}; cur.events.push({ id: 'e' + Core.uid(4), name: '', date: last.date || '', time: '19:00', venue: '', address: '', map: '', rsvp: true }); draw(); preview(false); return; }
      if (b.dataset.add === 'faq') { (cur.faq = cur.faq || []).push({ q: '', a: '' }); draw(); const ins = $$('.cz-faq input'); if (ins.length) ins[ins.length - 1].focus(); return; }
      if (b.dataset.add === 'schedule') { (cur.schedule = cur.schedule || []).push({ time: '', text: '' }); draw(); const ins = $$('.cz-sch input[type=time]'); if (ins.length) ins[ins.length - 1].focus(); return; }
      if (b.dataset.mv) { const [i, dz] = b.dataset.mv.split(':').map(Number), j = i + dz; if (cur.photos[j] !== undefined) { const t = cur.photos[i]; cur.photos[i] = cur.photos[j]; cur.photos[j] = t; } draw(); preview(false); return; }
      if (b.dataset.where) { where(+b.dataset.where); return; }
      if (b.dataset.cover) { const i = +b.dataset.cover; cur.photos.unshift(cur.photos.splice(i, 1)[0]); draw(); preview(false); return; }
      if (b.dataset.boxed !== undefined) { if (!!b.dataset.boxed === !!W.tplOf(id).boxed) delete cur.overrides.boxed; else cur.overrides.boxed = !!b.dataset.boxed; draw(); preview(false); return; }
      if (b.dataset.acc) { cur.overrides.p = Object.assign({}, cur.overrides.p, { accent: b.dataset.acc }); if (b.dataset.acc === W.tplOf(id).p.accent) delete cur.overrides.p.accent; draw(); preview(false); return; }
      if (b.dataset.bg) { cur.overrides.p = Object.assign({}, cur.overrides.p, { bg: b.dataset.bg }); if (b.dataset.bg === W.tplOf(id).p.bg) delete cur.overrides.p.bg; draw(); preview(false); return; }
      if (b.dataset.font) { const t0 = W.tplOf(id); if (b.dataset.font === (t0.f.s || t0.f.d)) delete cur.overrides.f; else cur.overrides.f = { s: b.dataset.font }; draw(); preview(false); return; }
      if (b.dataset.ver && b.dataset.ver !== id) {
        // same design, another colour version: carry the draft over and reopen the page on it
        const nid = b.dataset.ver, d = clone(cur); d.template = nid; d.overrides = {};
        try { localStorage.setItem('waad-design-' + nid, JSON.stringify({ d, step, order, at: Date.now() })); } catch (x) { try { localStorage.setItem('waad-design-' + nid, JSON.stringify({ d: Object.assign({}, d, { photos: [] }), step, order, at: Date.now() })); } catch (y) {} }
        location.hash = '#/customize/' + nid + (Core.occOf(cur) !== 'wedding' ? '?o=' + Core.occOf(cur) : '');
        return;
      }
      if (b.hasAttribute('data-resetlook')) { cur.overrides = {}; draw(); preview(false); return; }
      if (b.hasAttribute('data-replay')) { replay(); return; }
      if (b.hasAttribute('data-submit')) submit(b);
    });

    function replay() {
      if (innerWidth < 980) { full(); return; }
      preview(true); setTimeout(() => P.open(), 1700);
    }

    async function submit(btn) {
      const er = $('.err'); er.textContent = '';
      const phone = String(order.phone || '').trim();
      if (!String(cur.bride || '').trim()) { er.textContent = 'اكتبوا الاسم في الخطوة الأولى'; return; }
      if (phone.replace(/\D/g, '').length < 8) { er.textContent = 'اكتبوا رقم واتساب كامل مع رمز الدولة'; $('#zo_phone').focus(); return; }
      const ev = cur.events[0] || {};
      const o = { names: Core.namesOf(cur, ' و'), phone, date: ev.date || '', package: order.package, template: id, city: order.city || '', notes: order.notes || '', occasion: Core.occOf(cur), design: cur };
      const S = W.settings, pk = (S.packages || []).find(x => x.id === o.package);
      btn.disabled = true; btn.textContent = 'جارٍ الإرسال…';
      if (API.isStatic && S.whatsapp) {
        // the published site has no server: the order and its details go to the team on WhatsApp
        const lines = ['مرحبا وعد، صمّمت دعوتي وبدي أطلبها:', 'القالب: ' + tpl0.name, 'المناسبة: ' + Core.OCC[o.occasion].label, 'الأسماء: ' + o.names, 'واتساب: ' + phone,
          pk && 'الباقة: ' + pk.name + ' (' + S.currency + pk.price + ')', o.city && 'المدينة: ' + o.city]
          .concat(cur.events.map((e, i) => `مناسبة ${i + 1}: ${[e.name, e.date, e.time, e.venue, e.address].filter(Boolean).join(' · ')}`))
          .concat(Core.occOf(cur) === 'project' ? ['عنوان المشروع: ' + cur.project.title, 'التخصّص: ' + (Core.MAJORS[cur.project.major] || {}).label, 'الكلية: ' + cur.project.uni, 'المشرف: ' + cur.project.supervisor, 'الفريق: ' + String(cur.project.team || '').split('\n').join('، '), 'اللجنة: ' + String(cur.project.committee || '').split('\n').join('، ')] : [])
          .concat([cur.photos.length && `الصور: ${cur.photos.length} (رح أرسلها هون)`, cur.overrides.p && cur.overrides.p.accent && 'اللون المميز: ' + cur.overrides.p.accent, cur.overrides.f && 'خط الأسماء: ' + cur.overrides.f.s, cur.overrides.opening && 'الافتتاحية: ' + (TP.OPENINGS[cur.overrides.opening] || cur.overrides.opening), o.notes && 'ملاحظات: ' + o.notes])
          .filter(Boolean).join('\n');
        const url = W.waLink(S.whatsapp, lines);
        window.open(url, '_blank', 'noopener');
        sent = `<h2 class="cz-t">خطوة أخيرة 🤍</h2><p>فتحنا لكم واتساب ورسالة الطلب جاهزة فيه. اضغطوا «إرسال» هناك ليوصلنا طلبكم${cur.photos.length ? '، وأرسلوا صوركم في نفس المحادثة' : ''}.</p><a class="btn pri" href="${esc(url)}" target="_blank" rel="noopener">افتحوا واتساب</a>`;
        draw(); return;
      }
      try {
        const r = await API.call('createOrder', o);
        if (API.isStatic) {
          // no server and no WhatsApp number: the order is only in this browser, so never say that it arrived
          const text = ['مرحبا وعد، صمّمت دعوتي وبدي أطلبها:', 'القالب: ' + tpl0.name, 'المناسبة: ' + Core.OCC[o.occasion].label, 'الأسماء: ' + o.names, 'واتساب: ' + phone, pk && 'الباقة: ' + pk.name, o.city && 'المدينة: ' + o.city]
            .concat(cur.events.map((e, i) => `مناسبة ${i + 1}: ${[e.name, e.date, e.time, e.venue, e.address].filter(Boolean).join(' · ')}`)).concat([o.notes && 'ملاحظات: ' + o.notes]).filter(Boolean).join('\n');
          sent = '<h2 class="cz-t">تصميمكم جاهز، والطلب لم يصلنا بعد</h2><p>استقبال الطلبات من الموقع غير مفعّل حالياً. انسخوا التفاصيل وأرسلوها لنا حيث تتواصلون معنا. تصميمكم محفوظ على هذا الجهاز.</p><button type="button" class="btn pri" data-ocopy>انسخوا تفاصيل الطلب</button>';
          draw(); $('[data-ocopy]').addEventListener('click', () => W.copy(text)); return;
        }
        sent = `<h2 class="cz-t">وصلنا طلبكم 🤍</h2><p>رقم الطلب: <b dir="ltr">${esc(r.id)}</b></p><p class="muted">دعوتكم محفوظة عندنا كما صمّمتموها. نتواصل معكم على <span dir="ltr">${esc(phone)}</span> خلال يوم عمل لنراجعها معكم ونرسل لكم الرابط.</p>${S.whatsapp ? `<a class="btn pri" href="${esc(W.waLink(S.whatsapp, 'مرحبا وعد، أرسلت طلب دعوة رقم ' + r.id + ' باسم ' + o.names))}" target="_blank" rel="noopener">راسلونا على واتساب</a>` : ''}`;
        done = true; try { localStorage.removeItem(KEY); } catch (x) {}
        $$('.cz-steps button').forEach(b => { b.disabled = true; });
        draw();
        $('[data-prev]').style.visibility = 'hidden';
      } catch (x) { er.textContent = x.status === 429 ? 'محاولات كثيرة، جرّبوا بعد دقيقة' : (x.message || 'تعذّر الإرسال'); btn.disabled = false; btn.textContent = 'إرسال الطلب'; }
    }

    photoClicks(P.scr); photoClicks($('.cz-full'));
    $$('.cz-steps button').forEach(b => b.addEventListener('click', () => go(+b.dataset.go)));
    $('[data-prev]').addEventListener('click', () => go(step - 1));
    $('[data-next]').addEventListener('click', () => go(step + 1));
    $('.cz-side [data-replay]').addEventListener('click', replay);
    $('[data-fs]').addEventListener('click', full);
    $('[data-fsclose]').addEventListener('click', closeFull);
    addEventListener('keydown', function esc_(e) { if (!document.body.contains(form)) { removeEventListener('keydown', esc_); return; } if (e.key === 'Escape' && !$('.cz-full').hidden) closeFull(); });

    draw();
    preview(true); if (innerWidth >= 980) setTimeout(() => P.open(), 1700);
  }

  window.WaadCustomize = { page };
})();

;