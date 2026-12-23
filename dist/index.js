import { createRequire as __gdCreateRequire } from "node:module"; const require = __gdCreateRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/proj4/dist/proj4-src.js
var require_proj4_src = __commonJS({
  "node_modules/proj4/dist/proj4-src.js"(exports, module) {
    (function(global, factory) {
      typeof exports === "object" && typeof module !== "undefined" ? module.exports = factory() : typeof define === "function" && define.amd ? define(factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, global.proj4 = factory());
    })(exports, (function() {
      "use strict";
      function globals(defs2) {
        defs2("EPSG:4326", "+title=WGS 84 (long/lat) +proj=longlat +ellps=WGS84 +datum=WGS84 +units=degrees");
        defs2("EPSG:4269", "+title=NAD83 (long/lat) +proj=longlat +a=6378137.0 +b=6356752.31414036 +ellps=GRS80 +datum=NAD83 +units=degrees");
        defs2("EPSG:3857", "+title=WGS 84 / Pseudo-Mercator +proj=merc +a=6378137 +b=6378137 +lat_ts=0.0 +lon_0=0.0 +x_0=0.0 +y_0=0 +k=1.0 +units=m +nadgrids=@null +no_defs");
        for (var i2 = 1; i2 <= 60; ++i2) {
          defs2("EPSG:" + (32600 + i2), "+proj=utm +zone=" + i2 + " +datum=WGS84 +units=m");
          defs2("EPSG:" + (32700 + i2), "+proj=utm +zone=" + i2 + " +south +datum=WGS84 +units=m");
        }
        defs2("EPSG:5041", "+title=WGS 84 / UPS North (E,N) +proj=stere +lat_0=90 +lon_0=0 +k=0.994 +x_0=2000000 +y_0=2000000 +datum=WGS84 +units=m");
        defs2("EPSG:5042", "+title=WGS 84 / UPS South (E,N) +proj=stere +lat_0=-90 +lon_0=0 +k=0.994 +x_0=2000000 +y_0=2000000 +datum=WGS84 +units=m");
        defs2.WGS84 = defs2["EPSG:4326"];
        defs2["EPSG:3785"] = defs2["EPSG:3857"];
        defs2.GOOGLE = defs2["EPSG:3857"];
        defs2["EPSG:900913"] = defs2["EPSG:3857"];
        defs2["EPSG:102113"] = defs2["EPSG:3857"];
      }
      var PJD_3PARAM = 1;
      var PJD_7PARAM = 2;
      var PJD_GRIDSHIFT = 3;
      var PJD_WGS84 = 4;
      var PJD_NODATUM = 5;
      var SRS_WGS84_SEMIMAJOR = 6378137;
      var SRS_WGS84_SEMIMINOR = 6356752314e-3;
      var SRS_WGS84_ESQUARED = 0.0066943799901413165;
      var SEC_TO_RAD = 484813681109536e-20;
      var HALF_PI = Math.PI / 2;
      var SIXTH = 0.16666666666666666;
      var RA4 = 0.04722222222222222;
      var RA6 = 0.022156084656084655;
      var EPSLN = 1e-10;
      var D2R$1 = 0.017453292519943295;
      var R2D = 57.29577951308232;
      var FORTPI = Math.PI / 4;
      var TWO_PI = Math.PI * 2;
      var SPI = 3.14159265359;
      var primeMeridian = {};
      primeMeridian.greenwich = 0;
      primeMeridian.lisbon = -9.131906111111;
      primeMeridian.paris = 2.337229166667;
      primeMeridian.bogota = -74.080916666667;
      primeMeridian.madrid = -3.687938888889;
      primeMeridian.rome = 12.452333333333;
      primeMeridian.bern = 7.439583333333;
      primeMeridian.jakarta = 106.807719444444;
      primeMeridian.ferro = -17.666666666667;
      primeMeridian.brussels = 4.367975;
      primeMeridian.stockholm = 18.058277777778;
      primeMeridian.athens = 23.7163375;
      primeMeridian.oslo = 10.722916666667;
      var units = {
        mm: { to_meter: 1e-3 },
        cm: { to_meter: 0.01 },
        ft: { to_meter: 0.3048 },
        "us-ft": { to_meter: 1200 / 3937 },
        fath: { to_meter: 1.8288 },
        kmi: { to_meter: 1852 },
        "us-ch": { to_meter: 20.1168402336805 },
        "us-mi": { to_meter: 1609.34721869444 },
        km: { to_meter: 1e3 },
        "ind-ft": { to_meter: 0.30479841 },
        "ind-yd": { to_meter: 0.91439523 },
        mi: { to_meter: 1609.344 },
        yd: { to_meter: 0.9144 },
        ch: { to_meter: 20.1168 },
        link: { to_meter: 0.201168 },
        dm: { to_meter: 0.1 },
        in: { to_meter: 0.0254 },
        "ind-ch": { to_meter: 20.11669506 },
        "us-in": { to_meter: 0.025400050800101 },
        "us-yd": { to_meter: 0.914401828803658 }
      };
      var ignoredChar = /[\s_\-\/\(\)]/g;
      function match(obj, key2) {
        if (obj[key2]) {
          return obj[key2];
        }
        var keys2 = Object.keys(obj);
        var lkey = key2.toLowerCase().replace(ignoredChar, "");
        var i2 = -1;
        var testkey, processedKey;
        while (++i2 < keys2.length) {
          testkey = keys2[i2];
          processedKey = testkey.toLowerCase().replace(ignoredChar, "");
          if (processedKey === lkey) {
            return obj[testkey];
          }
        }
      }
      function projStr(defData) {
        var self2 = {};
        var paramObj = defData.split("+").map(function(v2) {
          return v2.trim();
        }).filter(function(a) {
          return a;
        }).reduce(function(p2, a) {
          var split = a.split("=");
          split.push(true);
          p2[split[0].toLowerCase()] = split[1];
          return p2;
        }, {});
        var paramName, paramVal, paramOutname;
        var params2 = {
          proj: function(v2) {
            self2.projName = ["lonlat", "latlon", "latlong"].includes(v2) ? "longlat" : v2;
          },
          datum: "datumCode",
          rf: function(v2) {
            self2.rf = parseFloat(v2);
          },
          lat_0: function(v2) {
            self2.lat0 = v2 * D2R$1;
          },
          lat_1: function(v2) {
            self2.lat1 = v2 * D2R$1;
          },
          lat_2: function(v2) {
            self2.lat2 = v2 * D2R$1;
          },
          lat_ts: function(v2) {
            self2.lat_ts = v2 * D2R$1;
          },
          lon_0: function(v2) {
            self2.long0 = v2 * D2R$1;
          },
          lon_wrap: function(v2) {
            self2.long_wrap = parseFloat(v2) * D2R$1;
          },
          lon_1: function(v2) {
            self2.long1 = v2 * D2R$1;
          },
          lon_2: function(v2) {
            self2.long2 = v2 * D2R$1;
          },
          alpha: function(v2) {
            self2.alpha = parseFloat(v2) * D2R$1;
          },
          gamma: function(v2) {
            self2.rectified_grid_angle = parseFloat(v2) * D2R$1;
          },
          lonc: function(v2) {
            self2.longc = v2 * D2R$1;
          },
          x_0: function(v2) {
            self2.x0 = parseFloat(v2);
          },
          y_0: function(v2) {
            self2.y0 = parseFloat(v2);
          },
          h_0: function(v2) {
            self2.h = parseFloat(v2);
          },
          k_0: function(v2) {
            self2.k0 = parseFloat(v2);
          },
          k: function(v2) {
            self2.k0 = parseFloat(v2);
          },
          a: function(v2) {
            self2.a = parseFloat(v2);
          },
          b: function(v2) {
            self2.b = parseFloat(v2);
          },
          r: function(v2) {
            self2.a = self2.b = parseFloat(v2);
          },
          r_a: function() {
            self2.R_A = true;
          },
          zone: function(v2) {
            self2.zone = parseInt(v2, 10);
          },
          south: function() {
            self2.utmSouth = true;
          },
          hyperbolic: function() {
            self2.hyperbolic = true;
          },
          towgs84: function(v2) {
            self2.datum_params = v2.split(",").map(function(a) {
              return parseFloat(a);
            });
          },
          to_meter: function(v2) {
            self2.to_meter = parseFloat(v2);
          },
          units: function(v2) {
            self2.units = v2;
            var unit = match(units, v2);
            if (unit) {
              self2.to_meter = unit.to_meter;
            }
          },
          from_greenwich: function(v2) {
            self2.from_greenwich = v2 * D2R$1;
          },
          pm: function(v2) {
            var pm = match(primeMeridian, v2);
            self2.from_greenwich = (pm ? pm : parseFloat(v2)) * D2R$1;
          },
          nadgrids: function(v2) {
            if (v2 === "@null") {
              self2.datumCode = "none";
            } else {
              self2.nadgrids = v2;
            }
          },
          axis: function(v2) {
            var legalAxis = "ewnsud";
            if (v2.length === 3 && legalAxis.indexOf(v2.substr(0, 1)) !== -1 && legalAxis.indexOf(v2.substr(1, 1)) !== -1 && legalAxis.indexOf(v2.substr(2, 1)) !== -1) {
              self2.axis = v2;
            }
          },
          approx: function() {
            self2.approx = true;
          },
          over: function() {
            self2.over = true;
          }
        };
        for (paramName in paramObj) {
          paramVal = paramObj[paramName];
          if (paramName in params2) {
            paramOutname = params2[paramName];
            if (typeof paramOutname === "function") {
              paramOutname(paramVal);
            } else {
              self2[paramOutname] = paramVal;
            }
          } else {
            self2[paramName] = paramVal;
          }
        }
        if (typeof self2.datumCode === "string" && self2.datumCode !== "WGS84") {
          self2.datumCode = self2.datumCode.toLowerCase();
        }
        self2["projStr"] = defData;
        return self2;
      }
      var D2R = 0.017453292519943295;
      function d2r(input) {
        return input * D2R;
      }
      function isEquidistantCylindrical(projName) {
        return /^(equirectangular|equidistant[ _]cylindrical)/i.test(projName || "");
      }
      function applyProjectionDefaults(wkt2) {
        const normalizedProjName = (wkt2.projName || "").toLowerCase().replace(/_/g, " ");
        if (wkt2.long0 === void 0 && wkt2.longc !== void 0) {
          wkt2.long0 = wkt2.longc;
        }
        if (!wkt2.lat_ts && wkt2.lat1 && (normalizedProjName === "stereographic south pole" || normalizedProjName === "polar stereographic (variant b)")) {
          wkt2.lat0 = d2r(wkt2.lat1 > 0 ? 90 : -90);
          wkt2.lat_ts = wkt2.lat1;
          delete wkt2.lat1;
        } else if (!wkt2.lat_ts && wkt2.lat0 && (normalizedProjName === "polar stereographic" || normalizedProjName === "polar stereographic (variant a)")) {
          wkt2.lat_ts = wkt2.lat0;
          wkt2.lat0 = d2r(wkt2.lat0 > 0 ? 90 : -90);
          delete wkt2.lat1;
        } else if (wkt2.lat_ts === void 0 && wkt2.lat1 !== void 0 && isEquidistantCylindrical(wkt2.projName)) {
          wkt2.lat_ts = wkt2.lat1;
          delete wkt2.lat1;
        }
      }
      class PROJJSONBuilderBase {
        static getId(node) {
          const idNode = node.find((child) => Array.isArray(child) && child[0] === "ID");
          if (idNode && idNode.length >= 3) {
            return {
              authority: idNode[1],
              code: this.parseCode(idNode[2])
            };
          }
          return null;
        }
        // PROJJSON codes are integers, or strings for codes like IGNF:LURESG
        static parseCode(code) {
          return /^-?\d+$/.test(code) ? parseInt(code, 10) : code;
        }
        static convertUnit(node, type = "unit") {
          if (!node || node.length < 3) {
            return { type, name: "unknown", conversion_factor: null };
          }
          const name2 = node[1];
          const conversionFactor = parseFloat(node[2]) || null;
          const idNode = node.find((child) => Array.isArray(child) && child[0] === "ID");
          const id = idNode ? {
            authority: idNode[1],
            code: this.parseCode(idNode[2])
          } : null;
          return {
            type,
            name: name2,
            conversion_factor: conversionFactor,
            id
          };
        }
        static convertAxis(node) {
          const name2 = node[1] || "Unknown";
          let direction;
          const abbreviationMatch = name2.match(/^\((.)\)$/);
          if (abbreviationMatch) {
            const abbreviation = abbreviationMatch[1].toUpperCase();
            if (abbreviation === "E") direction = "east";
            else if (abbreviation === "N") direction = "north";
            else if (abbreviation === "U") direction = "up";
            else if (node[2]) direction = node[2];
            else throw new Error(`Unknown axis abbreviation: ${abbreviation}`);
          } else {
            direction = node[2] || "unknown";
          }
          const orderNode = node.find((child) => Array.isArray(child) && child[0] === "ORDER");
          const order2 = orderNode ? parseInt(orderNode[1], 10) : null;
          const unitNode = node.find(
            (child) => Array.isArray(child) && (child[0] === "LENGTHUNIT" || child[0] === "ANGLEUNIT" || child[0] === "SCALEUNIT")
          );
          const unit = this.convertUnit(unitNode);
          return {
            name: name2,
            direction,
            // Use the valid PROJJSON direction value
            unit,
            order: order2
          };
        }
        static extractAxes(node) {
          return node.filter((child) => Array.isArray(child) && child[0] === "AXIS").map((axis) => this.convertAxis(axis)).sort((a, b) => (a.order || 0) - (b.order || 0));
        }
        // A prime meridian without a unit takes the angle unit of its CRS (ISO 19162, 8.2.2).
        // Like PROJ, write the longitude as a number in degrees, or as a value with a unit.
        static convertPrimeMeridianLongitude(primem, crsAngleUnitNode) {
          const value = parseFloat(primem[2]);
          const unitNode = primem.find(
            (child) => Array.isArray(child) && (child[0] === "ANGLEUNIT" || child[0] === "UNIT")
          ) || crsAngleUnitNode;
          const unit = this.convertUnit(unitNode, "AngularUnit");
          if (!unit.conversion_factor || Math.abs(unit.conversion_factor / d2r(1) - 1) < 1e-9) {
            return value;
          }
          return { value, unit };
        }
        static convert(node, result = {}) {
          switch (node[0]) {
            case "PROJCRS":
              result.type = "ProjectedCRS";
              result.name = node[1];
              const baseCrsNode = node.find(
                (child) => Array.isArray(child) && (child[0] === "BASEGEOGCRS" || child[0] === "BASEGEODCRS")
              );
              result.base_crs = baseCrsNode ? this.convert(baseCrsNode) : null;
              result.conversion = node.find((child) => Array.isArray(child) && child[0] === "CONVERSION") ? this.convert(node.find((child) => Array.isArray(child) && child[0] === "CONVERSION")) : null;
              const csNode = node.find((child) => Array.isArray(child) && child[0] === "CS");
              if (csNode) {
                result.coordinate_system = {
                  subtype: csNode[1],
                  axis: this.extractAxes(node)
                };
              }
              const lengthUnitNode = node.find((child) => Array.isArray(child) && child[0] === "LENGTHUNIT");
              if (lengthUnitNode) {
                const unit2 = this.convertUnit(lengthUnitNode);
                result.coordinate_system.unit = unit2;
              }
              result.id = this.getId(node);
              break;
            case "BASEGEOGCRS":
            case "BASEGEODCRS":
            case "GEOGCRS":
            case "GEODCRS":
              result.type = node[0] === "GEODCRS" ? "GeodeticCRS" : "GeographicCRS";
              result.name = node[1];
              const datumOrEnsembleNode = node.find(
                (child) => Array.isArray(child) && (child[0] === "DATUM" || child[0] === "ENSEMBLE")
              );
              if (datumOrEnsembleNode) {
                const datumOrEnsemble = this.convert(datumOrEnsembleNode);
                if (datumOrEnsembleNode[0] === "ENSEMBLE") {
                  result.datum_ensemble = datumOrEnsemble;
                } else {
                  result.datum = datumOrEnsemble;
                }
                const primem = node.find((child) => Array.isArray(child) && child[0] === "PRIMEM");
                if (primem && primem[1] !== "Greenwich") {
                  datumOrEnsemble.prime_meridian = {
                    name: primem[1],
                    longitude: this.convertPrimeMeridianLongitude(
                      primem,
                      node.find((child) => Array.isArray(child) && child[0] === "ANGLEUNIT")
                    )
                  };
                }
              }
              const geogCsNode = node.find((child) => Array.isArray(child) && child[0] === "CS");
              result.coordinate_system = {
                subtype: geogCsNode ? geogCsNode[1] : "ellipsoidal",
                axis: this.extractAxes(node)
              };
              result.id = this.getId(node);
              break;
            case "DATUM":
              result.type = "GeodeticReferenceFrame";
              result.name = node[1];
              result.ellipsoid = node.find((child) => Array.isArray(child) && child[0] === "ELLIPSOID") ? this.convert(node.find((child) => Array.isArray(child) && child[0] === "ELLIPSOID")) : null;
              break;
            case "ENSEMBLE":
              result.type = "DatumEnsemble";
              result.name = node[1];
              result.members = node.filter((child) => Array.isArray(child) && child[0] === "MEMBER").map((member) => ({
                type: "DatumEnsembleMember",
                name: member[1],
                id: this.getId(member)
                // Extract ID as { authority, code }
              }));
              const accuracyNode = node.find((child) => Array.isArray(child) && child[0] === "ENSEMBLEACCURACY");
              if (accuracyNode) {
                result.accuracy = parseFloat(accuracyNode[1]);
              }
              const ellipsoidNode = node.find((child) => Array.isArray(child) && child[0] === "ELLIPSOID");
              if (ellipsoidNode) {
                result.ellipsoid = this.convert(ellipsoidNode);
              }
              result.id = this.getId(node);
              break;
            case "ELLIPSOID":
              result.type = "Ellipsoid";
              result.name = node[1];
              result.semi_major_axis = parseFloat(node[2]);
              result.inverse_flattening = parseFloat(node[3]);
              const ellipsoidUnitNode = node.find((child) => Array.isArray(child) && child[0] === "LENGTHUNIT");
              if (ellipsoidUnitNode) {
                this.convert(ellipsoidUnitNode, result);
              }
              break;
            case "CONVERSION":
              result.type = "Conversion";
              result.name = node[1];
              result.method = node.find((child) => Array.isArray(child) && child[0] === "METHOD") ? this.convert(node.find((child) => Array.isArray(child) && child[0] === "METHOD")) : null;
              result.parameters = node.filter((child) => Array.isArray(child) && child[0] === "PARAMETER").map((param) => this.convert(param));
              break;
            case "METHOD":
              result.type = "Method";
              result.name = node[1];
              result.id = this.getId(node);
              break;
            case "PARAMETER":
              result.type = "Parameter";
              result.name = node[1];
              result.value = parseFloat(node[2]);
              result.unit = this.convertUnit(
                node.find(
                  (child) => Array.isArray(child) && (child[0] === "LENGTHUNIT" || child[0] === "ANGLEUNIT" || child[0] === "SCALEUNIT")
                )
              );
              result.id = this.getId(node);
              break;
            case "COMPOUNDCRS":
              result.type = "CompoundCRS";
              result.name = node[1];
              result.components = node.slice(2).filter((child) => Array.isArray(child) && child[0].endsWith("CRS")).map((child) => this.convert(child));
              result.id = this.getId(node);
              break;
            case "BOUNDCRS":
              result.type = "BoundCRS";
              const sourceCrsNode = node.find((child) => Array.isArray(child) && child[0] === "SOURCECRS");
              if (sourceCrsNode) {
                const sourceCrsContent = sourceCrsNode.find((child) => Array.isArray(child));
                result.source_crs = sourceCrsContent ? this.convert(sourceCrsContent) : null;
              }
              const targetCrsNode = node.find((child) => Array.isArray(child) && child[0] === "TARGETCRS");
              if (targetCrsNode) {
                const targetCrsContent = targetCrsNode.find((child) => Array.isArray(child));
                result.target_crs = targetCrsContent ? this.convert(targetCrsContent) : null;
              }
              const transformationNode = node.find((child) => Array.isArray(child) && child[0] === "ABRIDGEDTRANSFORMATION");
              if (transformationNode) {
                result.transformation = this.convert(transformationNode);
              } else {
                result.transformation = null;
              }
              break;
            case "ABRIDGEDTRANSFORMATION":
              result.type = "Transformation";
              result.name = node[1];
              result.method = node.find((child) => Array.isArray(child) && child[0] === "METHOD") ? this.convert(node.find((child) => Array.isArray(child) && child[0] === "METHOD")) : null;
              result.parameters = node.filter((child) => Array.isArray(child) && (child[0] === "PARAMETER" || child[0] === "PARAMETERFILE")).map((param) => {
                if (param[0] === "PARAMETER") {
                  return this.convert(param);
                } else if (param[0] === "PARAMETERFILE") {
                  return {
                    name: param[1],
                    value: param[2],
                    id: {
                      "authority": "EPSG",
                      "code": 8656
                    }
                  };
                }
              });
              if (result.parameters.length === 7) {
                const scaleDifference = result.parameters[6];
                if (scaleDifference.name === "Scale difference" && !scaleDifference.unit.conversion_factor) {
                  scaleDifference.value = Math.round((scaleDifference.value - 1) * 1e12) / 1e6;
                  scaleDifference.unit = { type: "ScaleUnit", name: "parts per million", conversion_factor: 1e-6, id: null };
                }
              }
              result.id = this.getId(node);
              break;
            case "AXIS":
              if (!result.coordinate_system) {
                result.coordinate_system = { type: "unspecified", axis: [] };
              }
              result.coordinate_system.axis.push(this.convertAxis(node));
              break;
            case "LENGTHUNIT":
              const unit = this.convertUnit(node, "LinearUnit");
              if (result.coordinate_system && result.coordinate_system.axis) {
                result.coordinate_system.axis.forEach((axis) => {
                  if (!axis.unit) {
                    axis.unit = unit;
                  }
                });
              }
              if (unit.conversion_factor && unit.conversion_factor !== 1) {
                if (result.semi_major_axis) {
                  result.semi_major_axis = {
                    value: result.semi_major_axis,
                    unit
                  };
                }
              }
              break;
            default:
              result.keyword = node[0];
              break;
          }
          return result;
        }
      }
      function upperCaseKeywords(node) {
        node[0] = node[0].toUpperCase();
        for (var i2 = 1; i2 < node.length; i2++) {
          if (Array.isArray(node[i2])) {
            upperCaseKeywords(node[i2]);
          }
        }
      }
      var preferredKeywords = {
        GEODETICCRS: "GEODCRS",
        GEOGRAPHICCRS: "GEOGCRS",
        PROJECTEDCRS: "PROJCRS",
        GEODETICDATUM: "DATUM",
        TRF: "DATUM",
        SPHEROID: "ELLIPSOID",
        PRIMEMERIDIAN: "PRIMEM",
        PROJECTION: "METHOD",
        VERTICALCRS: "VERTCRS",
        VERTICALDATUM: "VDATUM",
        VRF: "VDATUM",
        ENGINEERINGCRS: "ENGCRS",
        ENGINEERINGDATUM: "EDATUM",
        PARAMETRICDATUM: "PDATUM",
        TIMEDATUM: "TDATUM",
        TEMPORALQUANTITY: "TIMEUNIT"
      };
      function usePreferredKeywords(node) {
        node[0] = preferredKeywords[node[0]] || node[0];
        for (var i2 = 1; i2 < node.length; i2++) {
          if (Array.isArray(node[i2])) {
            usePreferredKeywords(node[i2]);
          }
        }
      }
      function buildPROJJSON(root) {
        upperCaseKeywords(root);
        usePreferredKeywords(root);
        return PROJJSONBuilderBase.convert(root);
      }
      function detectWKTVersion(wkt2) {
        const normalizedWKT = wkt2.toUpperCase();
        if (normalizedWKT.includes("PROJCRS") || normalizedWKT.includes("GEOGCRS") || normalizedWKT.includes("BOUNDCRS") || normalizedWKT.includes("VERTCRS") || normalizedWKT.includes("LENGTHUNIT") || normalizedWKT.includes("ANGLEUNIT") || normalizedWKT.includes("SCALEUNIT")) {
          return "WKT2";
        }
        if (normalizedWKT.includes("PROJCS") || normalizedWKT.includes("GEOGCS") || normalizedWKT.includes("LOCAL_CS") || normalizedWKT.includes("VERT_CS") || normalizedWKT.includes("UNIT")) {
          return "WKT1";
        }
        return "WKT1";
      }
      var NEUTRAL = 1;
      var KEYWORD = 2;
      var NUMBER = 3;
      var QUOTED = 4;
      var AFTERQUOTE = 5;
      var ENDED = -1;
      var whitespace = /\s/;
      var latin = /[A-Za-z]/;
      var keyword = /[A-Za-z84_]/;
      var endThings = /[,\])]/;
      var digets = /[\d\.Ee\-\+]/;
      function Parser(text) {
        if (typeof text !== "string") {
          throw new Error("not a string");
        }
        this.text = text.trim();
        this.level = 0;
        this.place = 0;
        this.root = null;
        this.stack = [];
        this.currentObject = null;
        this.state = NEUTRAL;
      }
      Parser.prototype.readCharicter = function() {
        var char = this.text[this.place++];
        if (this.state !== QUOTED) {
          while (whitespace.test(char)) {
            if (this.place >= this.text.length) {
              return;
            }
            char = this.text[this.place++];
          }
        }
        switch (this.state) {
          case NEUTRAL:
            return this.neutral(char);
          case KEYWORD:
            return this.keyword(char);
          case QUOTED:
            return this.quoted(char);
          case AFTERQUOTE:
            return this.afterquote(char);
          case NUMBER:
            return this.number(char);
          case ENDED:
            return;
        }
      };
      Parser.prototype.afterquote = function(char) {
        if (char === '"') {
          this.word += '"';
          this.state = QUOTED;
          return;
        }
        if (endThings.test(char)) {
          this.word = this.word.trim();
          this.afterItem(char);
          return;
        }
        throw new Error(`havn't handled "` + char + '" in afterquote yet, index ' + this.place);
      };
      Parser.prototype.afterItem = function(char) {
        if (char === ",") {
          if (this.word !== null) {
            this.currentObject.push(this.word);
          }
          this.word = null;
          this.state = NEUTRAL;
          return;
        }
        if (char === "]" || char === ")") {
          this.level--;
          if (this.word !== null) {
            this.currentObject.push(this.word);
            this.word = null;
          }
          this.state = NEUTRAL;
          this.currentObject = this.stack.pop();
          if (!this.currentObject) {
            this.state = ENDED;
          }
          return;
        }
      };
      Parser.prototype.number = function(char) {
        if (digets.test(char)) {
          this.word += char;
          return;
        }
        if (endThings.test(char)) {
          this.word = parseFloat(this.word);
          this.afterItem(char);
          return;
        }
        throw new Error(`havn't handled "` + char + '" in number yet, index ' + this.place);
      };
      Parser.prototype.quoted = function(char) {
        if (char === '"') {
          this.state = AFTERQUOTE;
          return;
        }
        this.word += char;
        return;
      };
      Parser.prototype.keyword = function(char) {
        if (keyword.test(char)) {
          this.word += char;
          return;
        }
        if (char === "[" || char === "(") {
          var newObjects = [];
          newObjects.push(this.word);
          this.level++;
          if (this.root === null) {
            this.root = newObjects;
          } else {
            this.currentObject.push(newObjects);
          }
          this.stack.push(this.currentObject);
          this.currentObject = newObjects;
          this.state = NEUTRAL;
          return;
        }
        if (endThings.test(char)) {
          this.afterItem(char);
          return;
        }
        throw new Error(`havn't handled "` + char + '" in keyword yet, index ' + this.place);
      };
      Parser.prototype.neutral = function(char) {
        if (latin.test(char)) {
          this.word = char;
          this.state = KEYWORD;
          return;
        }
        if (char === '"') {
          this.word = "";
          this.state = QUOTED;
          return;
        }
        if (digets.test(char)) {
          this.word = char;
          this.state = NUMBER;
          return;
        }
        if (endThings.test(char)) {
          this.afterItem(char);
          return;
        }
        throw new Error(`havn't handled "` + char + '" in neutral yet, index ' + this.place);
      };
      Parser.prototype.output = function() {
        while (this.place < this.text.length) {
          this.readCharicter();
        }
        if (this.state === ENDED) {
          return this.root;
        }
        throw new Error('unable to parse string "' + this.text + '". State is ' + this.state);
      };
      function parseString(txt) {
        var parser = new Parser(txt);
        return parser.output();
      }
      function mapit(obj, key2, value) {
        if (Array.isArray(key2)) {
          value.unshift(key2);
          key2 = null;
        }
        var thing = key2 ? {} : obj;
        var out = value.reduce(function(newObj, item) {
          sExpr(item, newObj);
          return newObj;
        }, thing);
        if (key2) {
          obj[key2] = out;
        }
      }
      function sExpr(v2, obj) {
        if (!Array.isArray(v2)) {
          obj[v2] = true;
          return;
        }
        var key2 = v2.shift();
        if (key2 === "PARAMETER") {
          key2 = v2.shift();
        }
        if (v2.length === 1) {
          if (Array.isArray(v2[0])) {
            obj[key2] = {};
            sExpr(v2[0], obj[key2]);
            return;
          }
          obj[key2] = v2[0];
          return;
        }
        if (!v2.length) {
          obj[key2] = true;
          return;
        }
        if (key2 === "TOWGS84") {
          obj[key2] = v2;
          return;
        }
        if (key2 === "AXIS") {
          if (!(key2 in obj)) {
            obj[key2] = [];
          }
          obj[key2].push(v2);
          return;
        }
        if (!Array.isArray(key2)) {
          obj[key2] = {};
        }
        var i2;
        switch (key2) {
          case "UNIT":
          case "PRIMEM":
          case "VERT_DATUM":
            obj[key2] = {
              name: v2[0].toLowerCase(),
              convert: v2[1]
            };
            if (v2.length === 3) {
              sExpr(v2[2], obj[key2]);
            }
            return;
          case "SPHEROID":
          case "ELLIPSOID":
            obj[key2] = {
              name: v2[0],
              a: v2[1],
              rf: v2[2]
            };
            if (v2.length === 4) {
              sExpr(v2[3], obj[key2]);
            }
            return;
          case "EDATUM":
          case "ENGINEERINGDATUM":
          case "LOCAL_DATUM":
          case "DATUM":
          case "VERT_CS":
          case "VERTCRS":
          case "VERTICALCRS":
            v2[0] = ["name", v2[0]];
            mapit(obj, key2, v2);
            return;
          case "COMPD_CS":
          case "COMPOUNDCRS":
          case "FITTED_CS":
          // the followings are the crs defined in
          // https://github.com/proj4js/proj4js/blob/1da4ed0b865d0fcb51c136090569210cdcc9019e/lib/parseCode.js#L11
          case "PROJECTEDCRS":
          case "PROJCRS":
          case "GEOGCS":
          case "GEOCCS":
          case "PROJCS":
          case "LOCAL_CS":
          case "GEODCRS":
          case "GEODETICCRS":
          case "GEODETICDATUM":
          case "ENGCRS":
          case "ENGINEERINGCRS":
            v2[0] = ["name", v2[0]];
            mapit(obj, key2, v2);
            obj[key2].type = key2;
            return;
          default:
            i2 = -1;
            while (++i2 < v2.length) {
              if (!Array.isArray(v2[i2])) {
                return sExpr(v2, obj[key2]);
              }
            }
            return mapit(obj, key2, v2);
        }
      }
      function processUnit(unit) {
        let result = { units: null, to_meter: void 0 };
        if (typeof unit === "string") {
          result.units = unit.toLowerCase();
          if (result.units === "metre") {
            result.units = "meter";
          }
          if (result.units === "meter") {
            result.to_meter = 1;
          }
        } else if (unit && unit.name) {
          result.units = unit.name.toLowerCase();
          if (result.units === "metre") {
            result.units = "meter";
          }
          result.to_meter = unit.conversion_factor;
        }
        return result;
      }
      function toValue(valueOrObject) {
        if (typeof valueOrObject === "object") {
          return valueOrObject.value * valueOrObject.unit.conversion_factor;
        }
        return valueOrObject;
      }
      function toRadians(angle) {
        if (typeof angle !== "object") {
          return angle * Math.PI / 180;
        }
        return angle.unit === "degree" ? angle.value * Math.PI / 180 : toValue(angle);
      }
      const ARC_SECOND = Math.PI / 648e3;
      const DATUM_PARAMS_UNITS = [1, 1, 1, ARC_SECOND, ARC_SECOND, ARC_SECOND, 1e-6];
      function toDatumParam(param, i2) {
        const unit = param.unit;
        const factor = unit && typeof unit === "object" ? unit.conversion_factor : unit === "degree" ? Math.PI / 180 : unit === "metre" || unit === "unity" ? 1 : null;
        return factor && i2 < DATUM_PARAMS_UNITS.length ? param.value * factor / DATUM_PARAMS_UNITS[i2] : param.value;
      }
      function isCoordinateFrameRotation(method) {
        if (!method) {
          return false;
        }
        if (method.id && method.id.authority === "EPSG") {
          return [9607, 1032, 1038].includes(Number(method.id.code));
        }
        return /^Coordinate Frame rotation\b/i.test(method.name);
      }
      function calculateEllipsoid(value, result) {
        if (value.ellipsoid.radius) {
          result.a = value.ellipsoid.radius;
          result.rf = 0;
        } else {
          result.a = toValue(value.ellipsoid.semi_major_axis);
          if (value.ellipsoid.inverse_flattening !== void 0) {
            result.rf = value.ellipsoid.inverse_flattening;
          } else if (value.ellipsoid.semi_major_axis !== void 0 && value.ellipsoid.semi_minor_axis !== void 0) {
            result.rf = result.a / (result.a - toValue(value.ellipsoid.semi_minor_axis));
          }
        }
      }
      function isHorizontalCRS(crs) {
        if (crs.type === "BoundCRS") {
          return Boolean(crs.source_crs) && isHorizontalCRS(crs.source_crs);
        }
        if (crs.type === "GeodeticCRS") {
          return !crs.coordinate_system || crs.coordinate_system.subtype !== "Cartesian";
        }
        return crs.type === "GeographicCRS" || crs.type === "ProjectedCRS";
      }
      function transformPROJJSON(projjson, result = {}) {
        if (!projjson || typeof projjson !== "object") {
          return projjson;
        }
        if (projjson.type === "CompoundCRS") {
          const horizontal = (projjson.components || []).find(isHorizontalCRS);
          return horizontal ? transformPROJJSON(horizontal, result) : result;
        }
        if (projjson.type === "BoundCRS") {
          transformPROJJSON(projjson.source_crs, result);
          if (projjson.transformation) {
            if (projjson.transformation.method && projjson.transformation.method.name === "NTv2") {
              result.nadgrids = projjson.transformation.parameters[0].value;
            } else {
              result.datum_params = projjson.transformation.parameters.map(toDatumParam);
              if (result.datum_params.length >= 6 && isCoordinateFrameRotation(projjson.transformation.method)) {
                for (let i2 = 3; i2 < 6; ++i2) {
                  result.datum_params[i2] = -result.datum_params[i2];
                }
              }
            }
          }
          return result;
        }
        Object.keys(projjson).forEach((key2) => {
          const value = projjson[key2];
          if (value === null) {
            return;
          }
          switch (key2) {
            case "name":
              if (result.srsCode) {
                break;
              }
              result.name = value;
              result.srsCode = value;
              break;
            case "type":
              if (value === "GeographicCRS") {
                result.projName = "longlat";
              } else if (value === "GeodeticCRS") {
                if (projjson.coordinate_system && projjson.coordinate_system.subtype === "Cartesian") {
                  result.projName = "geocent";
                } else {
                  result.projName = "longlat";
                }
              } else if (value === "ProjectedCRS" && projjson.conversion && projjson.conversion.method) {
                result.projName = projjson.conversion.method.name;
              }
              break;
            case "datum":
            case "datum_ensemble":
              if (value.ellipsoid) {
                result.ellps = value.ellipsoid.name;
                calculateEllipsoid(value, result);
              }
              if (value.prime_meridian) {
                result.from_greenwich = toRadians(value.prime_meridian.longitude);
              }
              break;
            case "ellipsoid":
              result.ellps = value.name;
              calculateEllipsoid(value, result);
              break;
            case "prime_meridian":
              result.long0 = toRadians(value.longitude || 0);
              break;
            case "coordinate_system":
              if (value.axis) {
                const directionMap = {
                  "east": "e",
                  "north": "n",
                  "west": "w",
                  "south": "s",
                  "up": "u",
                  "down": "d",
                  "geocentricx": "e",
                  "geocentricy": "n",
                  "geocentricz": "u"
                };
                const mapped = value.axis.map((axis) => directionMap[axis.direction.toLowerCase()]);
                if (mapped.every(Boolean)) {
                  result.axis = mapped.join("");
                  if (result.axis.length === 2) {
                    result.axis += "u";
                  }
                }
                if (value.unit) {
                  const { units: units2, to_meter } = processUnit(value.unit);
                  result.units = units2;
                  result.to_meter = to_meter;
                } else if (value.axis[0] && value.axis[0].unit) {
                  const { units: units2, to_meter } = processUnit(value.axis[0].unit);
                  result.units = units2;
                  result.to_meter = to_meter;
                }
              }
              break;
            case "id":
              if (value.authority && value.code) {
                result.title = value.authority + ":" + value.code;
              }
              break;
            case "conversion":
              if (value.method && value.method.name) {
                result.projName = value.method.name;
              }
              if (value.parameters) {
                value.parameters.forEach((param) => {
                  const paramName = param.name.toLowerCase().replace(/\s+/g, "_");
                  const paramValue = param.value;
                  if (param.unit && param.unit.conversion_factor) {
                    result[paramName] = paramValue * param.unit.conversion_factor;
                  } else if (param.unit === "degree") {
                    result[paramName] = paramValue * Math.PI / 180;
                  } else {
                    result[paramName] = paramValue;
                  }
                });
              }
              break;
            case "unit":
              if (value.name) {
                result.units = value.name.toLowerCase();
                if (result.units === "metre") {
                  result.units = "meter";
                }
              }
              if (value.conversion_factor) {
                result.to_meter = value.conversion_factor;
              }
              break;
            case "base_crs":
              transformPROJJSON(value, result);
              result.datumCode = value.id ? value.id.authority + "_" + value.id.code : value.name;
              break;
          }
        });
        if (!result.datumCode && (projjson.type === "GeographicCRS" || projjson.type === "GeodeticCRS") && projjson.id) {
          result.datumCode = projjson.id.authority + "_" + projjson.id.code;
        }
        if (result.latitude_of_false_origin !== void 0) {
          result.lat0 = result.latitude_of_false_origin;
        }
        if (result.longitude_of_false_origin !== void 0) {
          result.long0 = result.longitude_of_false_origin;
        }
        if (result.latitude_of_standard_parallel !== void 0) {
          result.lat0 = result.latitude_of_standard_parallel;
          result.lat1 = result.latitude_of_standard_parallel;
        }
        if (result.latitude_of_1st_standard_parallel !== void 0) {
          result.lat1 = result.latitude_of_1st_standard_parallel;
        }
        if (result.latitude_of_2nd_standard_parallel !== void 0) {
          result.lat2 = result.latitude_of_2nd_standard_parallel;
        }
        if (result.latitude_of_projection_centre !== void 0) {
          result.lat0 = result.latitude_of_projection_centre;
        }
        if (result.longitude_of_projection_centre !== void 0) {
          result.longc = result.longitude_of_projection_centre;
        }
        if (result.easting_at_false_origin !== void 0) {
          result.x0 = result.easting_at_false_origin;
        }
        if (result.northing_at_false_origin !== void 0) {
          result.y0 = result.northing_at_false_origin;
        }
        if (result.latitude_of_natural_origin !== void 0) {
          result.lat0 = result.latitude_of_natural_origin;
        }
        if (result.longitude_of_natural_origin !== void 0) {
          result.long0 = result.longitude_of_natural_origin;
        }
        if (result.longitude_of_origin !== void 0) {
          result.long0 = result.longitude_of_origin;
        }
        if (result.false_easting !== void 0) {
          result.x0 = result.false_easting;
        }
        if (result.easting_at_projection_centre) {
          result.x0 = result.easting_at_projection_centre;
        }
        if (result.false_northing !== void 0) {
          result.y0 = result.false_northing;
        }
        if (result.northing_at_projection_centre) {
          result.y0 = result.northing_at_projection_centre;
        }
        if (result.projection_plane_origin_height !== void 0) {
          result.h = result.projection_plane_origin_height;
        }
        if (result.satellite_height !== void 0) {
          result.h = result.satellite_height;
        }
        if (result.viewpoint_height !== void 0) {
          result.h = result.viewpoint_height;
        }
        if (result.standard_parallel_1 !== void 0) {
          result.lat1 = result.standard_parallel_1;
        }
        if (result.standard_parallel_2 !== void 0) {
          result.lat2 = result.standard_parallel_2;
        }
        if (result.scale_factor_at_natural_origin !== void 0) {
          result.k0 = result.scale_factor_at_natural_origin;
        }
        if (result.scale_factor_at_projection_centre !== void 0) {
          result.k0 = result.scale_factor_at_projection_centre;
        }
        if (result.scale_factor_on_pseudo_standard_parallel !== void 0) {
          result.k0 = result.scale_factor_on_pseudo_standard_parallel;
        }
        if (result.azimuth !== void 0) {
          result.alpha = result.azimuth;
        }
        if (result.azimuth_at_projection_centre !== void 0) {
          result.alpha = result.azimuth_at_projection_centre;
        }
        if (result.angle_from_rectified_to_skew_grid) {
          result.rectified_grid_angle = result.angle_from_rectified_to_skew_grid;
        }
        if (result.long0 === void 0 && result.central_meridian !== void 0) {
          result.long0 = result.central_meridian;
        }
        if (result.lat0 === void 0 && result.latitude_of_origin !== void 0) {
          result.lat0 = result.latitude_of_origin;
        }
        if (result.lat0 === void 0 && result.latitude_of_center !== void 0) {
          result.lat0 = result.latitude_of_center;
        }
        if (result.longc === void 0 && result.longitude_of_center !== void 0) {
          result.longc = result.longitude_of_center;
        }
        if (result.k0 === void 0 && result.scale_factor !== void 0) {
          result.k0 = result.scale_factor;
        }
        applyProjectionDefaults(result);
        return result;
      }
      var knownTypes = [
        "PROJECTEDCRS",
        "PROJCRS",
        "GEOGCS",
        "GEOCCS",
        "PROJCS",
        "LOCAL_CS",
        "GEODCRS",
        "GEODETICCRS",
        "GEODETICDATUM",
        "ENGCRS",
        "ENGINEERINGCRS"
      ];
      var projectionProperties = [
        "projName",
        "axis",
        "units",
        "to_meter",
        "datumCode",
        "datum_params",
        "nadgrids",
        "ellps",
        "from_greenwich",
        "a",
        "rf",
        "sphere",
        "k0",
        "x0",
        "y0",
        "long0",
        "longc",
        "lat0",
        "lat1",
        "lat2",
        "lat_ts",
        "alpha",
        "rectified_grid_angle"
      ];
      function rename(obj, params2) {
        var outName = params2[0];
        var inName = params2[1];
        if (!(outName in obj) && inName in obj) {
          obj[outName] = obj[inName];
          if (params2.length === 3) {
            obj[outName] = params2[2](obj[outName]);
          }
        }
      }
      function cleanWKT(wkt2) {
        var keys2 = Object.keys(wkt2);
        for (var i2 = 0, ii = keys2.length; i2 < ii; ++i2) {
          var key2 = keys2[i2];
          if (knownTypes.indexOf(key2) !== -1) {
            setPropertiesFromWkt(wkt2[key2]);
          }
          if (typeof wkt2[key2] === "object") {
            cleanWKT(wkt2[key2]);
          }
        }
      }
      function setPropertiesFromWkt(wkt2) {
        if (wkt2.AUTHORITY) {
          var authority = Object.keys(wkt2.AUTHORITY)[0];
          if (authority && authority in wkt2.AUTHORITY) {
            wkt2.title = authority + ":" + wkt2.AUTHORITY[authority];
          }
        }
        if (wkt2.type === "GEOGCS") {
          wkt2.projName = "longlat";
        } else if (wkt2.type === "LOCAL_CS") {
          wkt2.projName = "identity";
          wkt2.local = true;
        } else {
          if (typeof wkt2.PROJECTION === "object") {
            wkt2.projName = Object.keys(wkt2.PROJECTION)[0];
          } else {
            wkt2.projName = wkt2.PROJECTION;
          }
        }
        if (wkt2.AXIS) {
          var axisOrder = "";
          for (var i2 = 0, ii = wkt2.AXIS.length; i2 < ii; ++i2) {
            var axis = [wkt2.AXIS[i2][0].toLowerCase(), wkt2.AXIS[i2][1].toLowerCase()];
            if (axis[0].indexOf("north") !== -1 || (axis[0] === "y" || axis[0] === "lat") && axis[1] === "north") {
              axisOrder += "n";
            } else if (axis[0].indexOf("south") !== -1 || (axis[0] === "y" || axis[0] === "lat") && axis[1] === "south") {
              axisOrder += "s";
            } else if (axis[0].indexOf("east") !== -1 || (axis[0] === "x" || axis[0] === "lon") && axis[1] === "east") {
              axisOrder += "e";
            } else if (axis[0].indexOf("west") !== -1 || (axis[0] === "x" || axis[0] === "lon") && axis[1] === "west") {
              axisOrder += "w";
            }
          }
          if (axisOrder.length === 2) {
            axisOrder += "u";
          }
          if (axisOrder.length === 3) {
            wkt2.axis = axisOrder;
          }
        }
        if (wkt2.UNIT) {
          wkt2.units = wkt2.UNIT.name.toLowerCase();
          if (wkt2.units === "metre") {
            wkt2.units = "meter";
          }
          if (wkt2.UNIT.convert) {
            if (wkt2.type === "GEOGCS") {
              if (wkt2.DATUM && wkt2.DATUM.SPHEROID) {
                wkt2.to_meter = wkt2.UNIT.convert * wkt2.DATUM.SPHEROID.a;
              }
            } else {
              wkt2.to_meter = wkt2.UNIT.convert;
            }
          }
        }
        var geogcs = wkt2.GEOGCS;
        if (wkt2.type === "GEOGCS") {
          geogcs = wkt2;
        }
        if (geogcs) {
          if (geogcs.PRIMEM && geogcs.PRIMEM.convert) {
            wkt2.from_greenwich = d2r(geogcs.PRIMEM.convert);
          }
          if (geogcs.DATUM) {
            wkt2.datumCode = geogcs.DATUM.name.toLowerCase();
          } else {
            wkt2.datumCode = geogcs.name.toLowerCase();
          }
          if (wkt2.datumCode.slice(0, 2) === "d_") {
            wkt2.datumCode = wkt2.datumCode.slice(2);
          }
          if (wkt2.datumCode === "new_zealand_1949") {
            wkt2.datumCode = "nzgd49";
          }
          if (wkt2.datumCode === "wgs_1984" || wkt2.datumCode === "world_geodetic_system_1984") {
            if (wkt2.PROJECTION === "Mercator_Auxiliary_Sphere") {
              wkt2.sphere = true;
            }
            wkt2.datumCode = "wgs84";
          }
          if (wkt2.datumCode === "belge_1972") {
            wkt2.datumCode = "rnb72";
          }
          if (geogcs.DATUM && geogcs.DATUM.SPHEROID) {
            wkt2.ellps = geogcs.DATUM.SPHEROID.name.replace("_19", "").replace(/[Cc]larke\_18/, "clrk");
            if (wkt2.ellps.toLowerCase().slice(0, 13) === "international") {
              wkt2.ellps = "intl";
            }
            wkt2.a = geogcs.DATUM.SPHEROID.a;
            wkt2.rf = parseFloat(geogcs.DATUM.SPHEROID.rf);
          }
          if (geogcs.DATUM && geogcs.DATUM.TOWGS84) {
            wkt2.datum_params = geogcs.DATUM.TOWGS84;
          }
          if (~wkt2.datumCode.indexOf("osgb_1936")) {
            wkt2.datumCode = "osgb36";
          }
          if (~wkt2.datumCode.indexOf("osni_1952")) {
            wkt2.datumCode = "osni52";
          }
          if (~wkt2.datumCode.indexOf("tm65") || ~wkt2.datumCode.indexOf("geodetic_datum_of_1965")) {
            wkt2.datumCode = "ire65";
          }
          if (wkt2.datumCode === "ch1903+") {
            wkt2.datumCode = "ch1903";
          }
          if (~wkt2.datumCode.indexOf("israel")) {
            wkt2.datumCode = "isr93";
          }
        }
        if (wkt2.b && !isFinite(wkt2.b)) {
          wkt2.b = wkt2.a;
        }
        var angularUnit = geogcs && geogcs.UNIT && geogcs.UNIT.convert;
        var toRadians2 = angularUnit && Math.abs(angularUnit / d2r(1) - 1) > 1e-9 ? function(input) {
          return input * angularUnit;
        } : d2r;
        if (wkt2.rectified_grid_angle) {
          wkt2.rectified_grid_angle = toRadians2(wkt2.rectified_grid_angle);
        }
        function toMeter(input) {
          var ratio = wkt2.to_meter || 1;
          return input * ratio;
        }
        var renamer = function(a) {
          return rename(wkt2, a);
        };
        var list = [
          ["standard_parallel_1", "Standard_Parallel_1"],
          ["standard_parallel_1", "Latitude of 1st standard parallel"],
          ["standard_parallel_2", "Standard_Parallel_2"],
          ["standard_parallel_2", "Latitude of 2nd standard parallel"],
          ["false_easting", "False_Easting"],
          ["false_easting", "False easting"],
          ["false-easting", "Easting at false origin"],
          ["false_northing", "False_Northing"],
          ["false_northing", "False northing"],
          ["false_northing", "Northing at false origin"],
          ["central_meridian", "Central_Meridian"],
          ["central_meridian", "Longitude of natural origin"],
          ["central_meridian", "Longitude of false origin"],
          ["latitude_of_origin", "Latitude_Of_Origin"],
          ["latitude_of_origin", "Central_Parallel"],
          ["latitude_of_origin", "Latitude of natural origin"],
          ["latitude_of_origin", "Latitude of false origin"],
          ["scale_factor", "Scale_Factor"],
          ["k0", "scale_factor"],
          ["latitude_of_center", "Latitude_Of_Center"],
          ["latitude_of_center", "Latitude_of_center"],
          ["lat0", "latitude_of_center", toRadians2],
          ["longitude_of_center", "Longitude_Of_Center"],
          ["longitude_of_center", "Longitude_of_center"],
          ["longc", "longitude_of_center", toRadians2],
          ["x0", "false_easting", toMeter],
          ["y0", "false_northing", toMeter],
          ["long0", "central_meridian", toRadians2],
          ["lat0", "latitude_of_origin", toRadians2],
          ["lat1", "standard_parallel_1", toRadians2],
          ["lat2", "standard_parallel_2", toRadians2],
          ["h", "Height", toMeter],
          ["azimuth", "Azimuth"],
          ["alpha", "azimuth", toRadians2],
          ["srsCode", "name"]
        ];
        list.forEach(renamer);
        if (!isEquidistantCylindrical(wkt2.projName)) {
          renamer(["lat0", "standard_parallel_1", toRadians2]);
        }
        applyProjectionDefaults(wkt2);
      }
      function wkt(wkt2) {
        if (typeof wkt2 === "object") {
          return transformPROJJSON(wkt2);
        }
        const version = detectWKTVersion(wkt2);
        var lisp = parseString(wkt2);
        if (version === "WKT2") {
          const projjson = buildPROJJSON(lisp);
          return transformPROJJSON(projjson);
        }
        var type = lisp[0];
        var obj = {};
        sExpr(lisp, obj);
        cleanWKT(obj);
        var result = obj[type];
        if (type === "COMPD_CS") {
          var horizontal = result.PROJCS || result.GEOGCS;
          if (horizontal) {
            projectionProperties.forEach(function(key2) {
              if (key2 in horizontal) {
                result[key2] = horizontal[key2];
              }
            });
          }
        }
        return result;
      }
      function defs(name2) {
        var that = this;
        if (arguments.length === 2) {
          var def = arguments[1];
          if (typeof def === "string") {
            if (def.charAt(0) === "+") {
              defs[
                /** @type {string} */
                name2
              ] = projStr(arguments[1]);
            } else {
              defs[
                /** @type {string} */
                name2
              ] = wkt(arguments[1]);
            }
          } else if (def && typeof def === "object" && !("projName" in def)) {
            defs[
              /** @type {string} */
              name2
            ] = wkt(arguments[1]);
          } else {
            defs[
              /** @type {string} */
              name2
            ] = def;
            if (!def) {
              delete defs[
                /** @type {string} */
                name2
              ];
            }
          }
        } else if (arguments.length === 1) {
          if (Array.isArray(name2)) {
            return name2.map(function(v2) {
              if (Array.isArray(v2)) {
                return defs.apply(that, v2);
              } else {
                return defs(v2);
              }
            });
          } else if (typeof name2 === "string") {
            if (name2 in defs) {
              return defs[name2];
            }
          } else if ("EPSG" in name2) {
            defs["EPSG:" + name2.EPSG] = name2;
          } else if ("ESRI" in name2) {
            defs["ESRI:" + name2.ESRI] = name2;
          } else if ("IAU2000" in name2) {
            defs["IAU2000:" + name2.IAU2000] = name2;
          } else {
            console.log(name2);
          }
          return;
        }
      }
      globals(defs);
      function testObj(code) {
        return typeof code === "string";
      }
      function testDef(code) {
        return code in defs;
      }
      function testWKT(code) {
        return code.indexOf("+") !== 0 && (code.indexOf("[") !== -1 || code.indexOf("(") !== -1) || typeof code === "object" && !("srsCode" in code);
      }
      var codes = ["3857", "900913", "3785", "102113"];
      function checkMercator(item) {
        if (item.title) {
          return item.title.toLowerCase().indexOf("epsg:") === 0 && codes.indexOf(item.title.substr(5)) > -1;
        }
        var auth = match(item, "authority");
        if (!auth) {
          return;
        }
        var code = match(auth, "epsg");
        return code && codes.indexOf(code) > -1;
      }
      function checkProjStr(item) {
        var ext = match(item, "extension");
        if (!ext) {
          return;
        }
        return match(ext, "proj4");
      }
      function testProj(code) {
        return code[0] === "+";
      }
      function parse(code) {
        let out;
        if (testObj(code)) {
          if (testDef(code)) {
            out = defs[code];
          } else if (testWKT(code)) {
            out = wkt(code);
            var maybeProjStr = checkProjStr(out);
            if (maybeProjStr) {
              out = projStr(maybeProjStr);
            }
          } else if (testProj(code)) {
            out = projStr(code);
          }
        } else if (!("projName" in code)) {
          out = wkt(code);
        } else {
          out = code;
        }
        return out && checkMercator(out) ? defs["EPSG:3857"] : out;
      }
      function extend(destination, source) {
        destination = destination || {};
        var value, property;
        if (!source) {
          return destination;
        }
        for (property in source) {
          value = source[property];
          if (value !== void 0) {
            destination[property] = value;
          }
        }
        return destination;
      }
      function msfnz(eccent, sinphi, cosphi) {
        var con = eccent * sinphi;
        return cosphi / Math.sqrt(1 - con * con);
      }
      function sign(x) {
        return x < 0 ? -1 : 1;
      }
      function adjust_lon(x, skipAdjust) {
        if (skipAdjust) {
          return x;
        }
        return Math.abs(x) <= SPI ? x : x - sign(x) * TWO_PI;
      }
      function tsfnz(eccent, phi, sinphi) {
        var con = eccent * sinphi;
        var com = 0.5 * eccent;
        con = Math.pow((1 - con) / (1 + con), com);
        return Math.tan(0.5 * (HALF_PI - phi)) / con;
      }
      function phi2z(eccent, ts) {
        var eccnth = 0.5 * eccent;
        var con, dphi;
        var phi = HALF_PI - 2 * Math.atan(ts);
        for (var i2 = 0; i2 <= 15; i2++) {
          con = eccent * Math.sin(phi);
          dphi = HALF_PI - 2 * Math.atan(ts * Math.pow((1 - con) / (1 + con), eccnth)) - phi;
          phi += dphi;
          if (Math.abs(dphi) <= 1e-10) {
            return phi;
          }
        }
        return -9999;
      }
      function init$C() {
        var con = this.b / this.a;
        this.es = 1 - con * con;
        this.e = Math.sqrt(this.es);
        if (this.lat_ts) {
          if (this.sphere) {
            this.k0 = Math.cos(this.lat_ts);
          } else {
            this.k0 = msfnz(this.e, Math.sin(this.lat_ts), Math.cos(this.lat_ts));
          }
        } else {
          if (!this.k0) {
            if (this.k) {
              this.k0 = this.k;
            } else {
              this.k0 = 1;
            }
          }
        }
      }
      function forward$z(p2) {
        var lon = p2.x;
        var lat = p2.y;
        if (lat * R2D > 90 && lat * R2D < -90 && lon * R2D > 180 && lon * R2D < -180) {
          return null;
        }
        var x, y;
        if (Math.abs(Math.abs(lat) - HALF_PI) <= EPSLN) {
          return null;
        } else {
          if (this.sphere) {
            x = this.x0 + this.a * this.k0 * adjust_lon(lon - this.long0, this.over);
            y = this.y0 + this.a * this.k0 * Math.log(Math.tan(FORTPI + 0.5 * lat));
          } else {
            var sinphi = Math.sin(lat);
            var ts = tsfnz(this.e, lat, sinphi);
            x = this.x0 + this.a * this.k0 * adjust_lon(lon - this.long0, this.over);
            y = this.y0 - this.a * this.k0 * Math.log(ts);
          }
          p2.x = x;
          p2.y = y;
          return p2;
        }
      }
      function inverse$z(p2) {
        var x = p2.x - this.x0;
        var y = p2.y - this.y0;
        var lon, lat;
        if (this.sphere) {
          lat = HALF_PI - 2 * Math.atan(Math.exp(-y / (this.a * this.k0)));
        } else {
          var ts = Math.exp(-y / (this.a * this.k0));
          lat = phi2z(this.e, ts);
          if (lat === -9999) {
            return null;
          }
        }
        lon = adjust_lon(this.long0 + x / (this.a * this.k0), this.over);
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$C = ["Mercator", "Popular Visualisation Pseudo Mercator", "Mercator_1SP", "Mercator_Auxiliary_Sphere", "Mercator_Variant_A", "merc"];
      var merc = {
        init: init$C,
        forward: forward$z,
        inverse: inverse$z,
        names: names$C
      };
      function init$B() {
      }
      function identity(pt) {
        return pt;
      }
      var names$B = ["longlat", "identity", "lonlat", "latlon", "latlong"];
      var longlat = {
        init: init$B,
        forward: identity,
        inverse: identity,
        names: names$B
      };
      var projs = [merc, longlat];
      var names$A = {};
      var projStore = [];
      function add(proj, i2) {
        var len = projStore.length;
        if (!proj.names) {
          console.log(i2);
          return true;
        }
        projStore[len] = proj;
        proj.names.forEach(function(n) {
          names$A[n.toLowerCase()] = len;
        });
        return this;
      }
      function getNormalizedProjName(n) {
        return n.replace(/[-\(\)\s]+/g, " ").trim().replace(/ /g, "_");
      }
      function get2(name2) {
        if (!name2) {
          return false;
        }
        var n = name2.toLowerCase();
        if (typeof names$A[n] !== "undefined" && projStore[names$A[n]]) {
          return projStore[names$A[n]];
        }
        n = getNormalizedProjName(n);
        if (n in names$A && projStore[names$A[n]]) {
          return projStore[names$A[n]];
        }
      }
      function start() {
        projs.forEach(add);
      }
      var projections = {
        start,
        add,
        get: get2
      };
      var ellipsoids = {
        MERIT: {
          a: 6378137,
          rf: 298.257,
          ellipseName: "MERIT 1983"
        },
        SGS85: {
          a: 6378136,
          rf: 298.257,
          ellipseName: "Soviet Geodetic System 85"
        },
        GRS80: {
          a: 6378137,
          rf: 298.257222101,
          ellipseName: "GRS 1980(IUGG, 1980)"
        },
        IAU76: {
          a: 6378140,
          rf: 298.257,
          ellipseName: "IAU 1976"
        },
        airy: {
          a: 6377563396e-3,
          b: 635625691e-2,
          ellipseName: "Airy 1830"
        },
        "APL4.9": {
          a: 6378137,
          rf: 298.25,
          ellipseName: "Appl. Physics. 1965"
        },
        NWL9D: {
          a: 6378145,
          rf: 298.25,
          ellipseName: "Naval Weapons Lab., 1965"
        },
        mod_airy: {
          a: 6377340189e-3,
          b: 6356034446e-3,
          ellipseName: "Modified Airy"
        },
        andrae: {
          a: 637710443e-2,
          rf: 300,
          ellipseName: "Andrae 1876 (Den., Iclnd.)"
        },
        danish: {
          a: 63770192563e-4,
          rf: 300,
          ellipseName: "Andrae 1876 (Denmark, Iceland)"
        },
        aust_SA: {
          a: 6378160,
          rf: 298.25,
          ellipseName: "Australian Natl & S. Amer. 1969"
        },
        GRS67: {
          a: 6378160,
          rf: 298.247167427,
          ellipseName: "GRS 67(IUGG 1967)"
        },
        GSK2011: {
          a: 63781365e-1,
          rf: 298.2564151,
          ellipseName: "GSK-2011"
        },
        bessel: {
          a: 6377397155e-3,
          rf: 299.1528128,
          ellipseName: "Bessel 1841"
        },
        bess_nam: {
          a: 6377483865e-3,
          rf: 299.1528128,
          ellipseName: "Bessel 1841 (Namibia)"
        },
        clrk66: {
          a: 63782064e-1,
          b: 63565838e-1,
          ellipseName: "Clarke 1866"
        },
        clrk80: {
          a: 6378249145e-3,
          rf: 293.4663,
          ellipseName: "Clarke 1880 mod."
        },
        clrk80ign: {
          a: 63782492e-1,
          b: 6356515,
          rf: 293.4660213,
          ellipseName: "Clarke 1880 (IGN)"
        },
        clrk58: {
          a: 6378293645208759e-9,
          rf: 294.2606763692654,
          ellipseName: "Clarke 1858"
        },
        CPM: {
          a: 63757387e-1,
          rf: 334.29,
          ellipseName: "Comm. des Poids et Mesures 1799"
        },
        delmbr: {
          a: 6376428,
          rf: 311.5,
          ellipseName: "Delambre 1810 (Belgium)"
        },
        engelis: {
          a: 637813605e-2,
          rf: 298.2566,
          ellipseName: "Engelis 1985"
        },
        evrst30: {
          a: 6377276345e-3,
          rf: 300.8017,
          ellipseName: "Everest 1830"
        },
        evrst48: {
          a: 6377304063e-3,
          rf: 300.8017,
          ellipseName: "Everest 1948"
        },
        evrst56: {
          a: 6377301243e-3,
          rf: 300.8017,
          ellipseName: "Everest 1956"
        },
        evrst69: {
          a: 6377295664e-3,
          rf: 300.8017,
          ellipseName: "Everest 1969"
        },
        evrstSS: {
          a: 6377298556e-3,
          rf: 300.8017,
          ellipseName: "Everest (Sabah & Sarawak)"
        },
        fschr60: {
          a: 6378166,
          rf: 298.3,
          ellipseName: "Fischer (Mercury Datum) 1960"
        },
        fschr60m: {
          a: 6378155,
          rf: 298.3,
          ellipseName: "Fischer 1960"
        },
        fschr68: {
          a: 6378150,
          rf: 298.3,
          ellipseName: "Fischer 1968"
        },
        helmert: {
          a: 6378200,
          rf: 298.3,
          ellipseName: "Helmert 1906"
        },
        hough: {
          a: 6378270,
          rf: 297,
          ellipseName: "Hough"
        },
        intl: {
          a: 6378388,
          rf: 297,
          ellipseName: "International 1909 (Hayford)"
        },
        kaula: {
          a: 6378163,
          rf: 298.24,
          ellipseName: "Kaula 1961"
        },
        lerch: {
          a: 6378139,
          rf: 298.257,
          ellipseName: "Lerch 1979"
        },
        mprts: {
          a: 6397300,
          rf: 191,
          ellipseName: "Maupertius 1738"
        },
        new_intl: {
          a: 63781575e-1,
          b: 63567722e-1,
          ellipseName: "New International 1967"
        },
        plessis: {
          a: 6376523,
          b: 6355863,
          ellipseName: "Plessis 1817 (France)"
        },
        PZ90: {
          a: 6378136,
          rf: 298.25784,
          ellipseName: "PZ-90"
        },
        krass: {
          a: 6378245,
          rf: 298.3,
          ellipseName: "Krassovsky, 1942"
        },
        SEasia: {
          a: 6378155,
          b: 63567733205e-4,
          ellipseName: "Southeast Asia"
        },
        walbeck: {
          a: 6376896,
          b: 63558348467e-4,
          ellipseName: "Walbeck"
        },
        WGS60: {
          a: 6378165,
          rf: 298.3,
          ellipseName: "WGS 60"
        },
        WGS66: {
          a: 6378145,
          rf: 298.25,
          ellipseName: "WGS 66"
        },
        WGS72: {
          a: 6378135,
          rf: 298.26,
          ellipseName: "WGS 72"
        },
        WGS84: {
          a: 6378137,
          rf: 298.257223563,
          ellipseName: "WGS 84"
        },
        sphere: {
          a: 6370997,
          b: 6370997,
          ellipseName: "Normal Sphere (r=6370997)"
        }
      };
      const WGS84 = ellipsoids.WGS84;
      function eccentricity(a, b, rf, R_A) {
        var a2 = a * a;
        var b2 = b * b;
        var es = (a2 - b2) / a2;
        var e = 0;
        if (R_A) {
          a *= 1 - es * (SIXTH + es * (RA4 + es * RA6));
          a2 = a * a;
          es = 0;
        } else {
          e = Math.sqrt(es);
        }
        var ep2 = (a2 - b2) / b2;
        return {
          es,
          e,
          ep2
        };
      }
      function sphere(a, b, rf, ellps, sphere2) {
        if (!a) {
          var ellipse = match(ellipsoids, ellps);
          if (!ellipse) {
            ellipse = WGS84;
          }
          a = ellipse.a;
          b = ellipse.b;
          rf = ellipse.rf;
        }
        if (rf && !b) {
          b = (1 - 1 / rf) * a;
        }
        if (rf === 0 || Math.abs(a - b) < EPSLN) {
          sphere2 = true;
          b = a;
        }
        return {
          a,
          b,
          rf,
          sphere: sphere2
        };
      }
      var datums = {
        wgs84: {
          towgs84: "0,0,0",
          ellipse: "WGS84",
          datumName: "WGS84"
        },
        ch1903: {
          towgs84: "674.374,15.056,405.346",
          ellipse: "bessel",
          datumName: "swiss"
        },
        ggrs87: {
          towgs84: "-199.87,74.79,246.62",
          ellipse: "GRS80",
          datumName: "Greek_Geodetic_Reference_System_1987"
        },
        nad83: {
          towgs84: "0,0,0",
          ellipse: "GRS80",
          datumName: "North_American_Datum_1983"
        },
        nad27: {
          nadgrids: "@conus,@alaska,@ntv2_0.gsb,@ntv1_can.dat",
          ellipse: "clrk66",
          datumName: "North_American_Datum_1927"
        },
        potsdam: {
          towgs84: "598.1,73.7,418.2,0.202,0.045,-2.455,6.7",
          ellipse: "bessel",
          datumName: "Potsdam Rauenberg 1950 DHDN"
        },
        carthage: {
          towgs84: "-263.0,6.0,431.0",
          ellipse: "clrk80ign",
          datumName: "Carthage 1934 Tunisia"
        },
        hermannskogel: {
          towgs84: "577.326,90.129,463.919,5.137,1.474,5.297,2.4232",
          ellipse: "bessel",
          datumName: "Hermannskogel"
        },
        mgi: {
          towgs84: "577.326,90.129,463.919,5.137,1.474,5.297,2.4232",
          ellipse: "bessel",
          datumName: "Militar-Geographische Institut"
        },
        osni52: {
          towgs84: "482.530,-130.596,564.557,-1.042,-0.214,-0.631,8.15",
          ellipse: "airy",
          datumName: "Irish National"
        },
        ire65: {
          towgs84: "482.530,-130.596,564.557,-1.042,-0.214,-0.631,8.15",
          ellipse: "mod_airy",
          datumName: "Ireland 1965"
        },
        rassadiran: {
          towgs84: "-133.63,-157.5,-158.62",
          ellipse: "intl",
          datumName: "Rassadiran"
        },
        nzgd49: {
          towgs84: "59.47,-5.04,187.44,0.47,-0.1,1.024,-4.5993",
          ellipse: "intl",
          datumName: "New Zealand Geodetic Datum 1949"
        },
        osgb36: {
          towgs84: "446.448,-125.157,542.060,0.1502,0.2470,0.8421,-20.4894",
          ellipse: "airy",
          datumName: "Ordnance Survey of Great Britain 1936"
        },
        s_jtsk: {
          towgs84: "589,76,480",
          ellipse: "bessel",
          datumName: "S-JTSK (Ferro)"
        },
        beduaram: {
          towgs84: "-106,-87,188",
          ellipse: "clrk80",
          datumName: "Beduaram"
        },
        gunung_segara: {
          towgs84: "-403,684,41",
          ellipse: "bessel",
          datumName: "Gunung Segara Jakarta"
        },
        rnb72: {
          towgs84: "106.869,-52.2978,103.724,-0.33657,0.456955,-1.84218,1",
          ellipse: "intl",
          datumName: "Reseau National Belge 1972"
        },
        amersfoort: {
          towgs84: "565.7381,50.4018,465.2904,-0.395026,0.330772,-1.876073,4.07244",
          ellipse: "bessel",
          datumName: "Amersfoort"
        }
      };
      var towgs84s = {
        "213.11,9.37,-74.95": "EPSG_5451",
        "-192.986,13.673,-39.309,-0.4099,-2.9332,2.6881,0.43": "IGNF_LURESG IGNF_LUREF IGNF_LURES IGNF_LUXGEO",
        "-119.4248,-303.65872,-11.00061,1.164298,0.174458,1.096259,3.657065": "EPSG_4614",
        "-499,-249,314": "EPSG_4615",
        "-76.822,257.457,-12.817,2.136,-0.033,-2.392,-0.031": "ESRI_37241",
        "-440.296,58.548,296.265,1.128,10.202,4.559,-0.438": "ESRI_37249",
        "-511.151,-181.269,139.609,1.05,2.703,1.798,3.071": "ESRI_37245",
        "24.9,-126.4,-93.2,-0.063,-0.247,-0.041,1.01": "EPSG_4178",
        "-472.29,-5.63,-304.12,0.4362,-0.8374,0.2563,1.8984": "EPSG_4622",
        "126.93,547.94,130.41,-2.7867,5.1612,-0.8584,13.8227": "EPSG_4625 IGNF_MART38 IGNF_MART38G IGNF_MART38GEO IGNF_MARTFD IGNF_MARTFDG",
        "0.023,0.036,-0.068,0.00176,0.00912,-0.01136,0.00439": "EPSG_5252 EPSG_5250 EPSG_5251",
        "597.1,71.4,412.1,0.894,0.068,-1.563,7.58": "EPSG_4314",
        "-178.3,-316.7,-131.5,5.278,6.077,10.979,19.166": "EPSG_4282",
        "-83.11,-97.38,-117.22,0.005693,-0.044698,0.044285,0.1218": "EPSG_4231",
        "-239.749,88.181,30.488,0.263,0.082,1.211,2.229": "EPSG_4274",
        "-180.624,-225.516,173.919,-0.81,-1.898,8.336,16.71006": "EPSG_4134",
        "18.38,192.45,96.82,0.056,-0.142,-0.2,-0.0013": "EPSG_4254",
        "-194.513,-63.978,-25.759,-3.4027,3.756,-3.352,-0.9175": "EPSG_4159",
        "0.072,-0.507,-0.245,0.0183,-0.0003,0.007,-0.0093": "EPSG_4687 EPSG_4998 EPSG_4999",
        "-83.58,-397.54,458.78,-17.595,-2.847,4.256,3.225": "EPSG_4227",
        "599.4,72.4,419.2,-0.062,-0.022,-2.723,6.46": "EPSG_4746",
        "612.4,77,440.2,-0.054,0.057,-2.797,2.55": "EPSG_4745",
        "8.846,-4.394,-1.122,-0.00237,-0.146528,0.130428,0.783926": "EPSG_6311 EPSG_6309 EPSG_6310",
        "565.7381,50.4018,465.2904,-0.395026,0.330772,-1.876073,4.07244": "EPSG_4289",
        "-89.5,-93.8,-123.1,0,0,-0.156,1.2": "EPSG_4230",
        "-123.02,-158.95,-168.47": "EPSG_4154",
        "570.8,85.7,462.8,4.998,1.587,5.261,3.56": "EPSG_4156",
        "482.5,-130.6,564.6,-1.042,-0.214,-0.631,8.15": "EPSG_4299 EPSG_4300 EPSG_4188",
        "33.4,-146.6,-76.3,-0.359,-0.053,0.844,-0.84": "EPSG_4179",
        "-106.8686,52.2978,-103.7239,0.3366,-0.457,1.8422,-1.2747": "EPSG_4313",
        "163.511,127.533,-159.789,0,0,0.814,-0.6": "EPSG_4194",
        "105,326,-102.5,0,0,0.814,-0.6": "EPSG_4195",
        "-45,417,-3.5,0,0,0.814,-0.6": "EPSG_4196",
        "-162.619,-276.959,-161.764,0.067753,-2.243648,-1.158828,-1.094246": "EPSG_4611",
        "137.092,131.66,91.475,-1.9436,-11.5993,-4.3321,-7.4824": "EPSG_4633 IGNF_LIFOU56 IGNF_LIFOU56G",
        "-408.809,366.856,-412.987,1.8842,-0.5308,2.1655,-121.0993": "EPSG_4641 IGNF_MARE53 IGNF_MARE53G",
        "-480.26,-438.32,-643.429,16.3119,20.1721,-4.0349,-111.7002": "EPSG_4643",
        "982.6087,552.753,-540.873,6.681627,-31.611492,-19.848161,16.805": "EPSG_4660",
        "97.295,-263.247,310.882,-1.5999,0.8386,3.1409,13.3259": "EPSG_4662",
        "577.88891,165.22205,391.18289,4.9145,-0.94729,-13.05098,7.78664": "EPSG_3906",
        "-209.3622,-87.8162,404.6198,0.0046,3.4784,0.5805,-1.4547": "EPSG_4307",
        "-76.269,-16.683,68.562,-6.275,10.536,-4.286,-13.686": "EPSG_6892",
        "221.597,152.441,176.523,2.403,1.3893,0.884,11.4648": "EPSG_4690",
        "218.769,150.75,176.75,3.5231,2.0037,1.288,10.9817": "EPSG_4691 IGNF_MOOREA87 IGNF_MOOREA87G IGNF_MOOREA87GEO",
        "72.51,345.411,79.241,-1.5862,-0.8826,-0.5495,1.3653": "EPSG_4629",
        "165.804,216.213,180.26,-0.6251,-0.4515,-0.0721,7.4111": "EPSG_4630",
        "217.109,86.452,23.711,0.0183,-0.0003,0.007,-0.0093": "EPSG_4692",
        "0,0,0,-0.008393,0.000749,-0.010276,0": "EPSG_9333 EPSG_9331 EPSG_9332",
        "601.705,84.263,485.227,4.7354,1.3145,5.393,-2.3887": "EPSG_4312 EPSG_9266 EPSG_9267",
        "-96.062,-82.428,-121.753,4.801,0.345,-1.376,1.496": "EPSG_4123",
        "-124.45,183.74,44.64,-0.4384,0.5446,-0.9706,-2.1365": "EPSG_4309",
        "-283.088,-70.693,117.445,-1.157,0.059,-0.652,-4.058": "ESRI_104106",
        "-275.7224,94.7824,340.8944,-8.001,-4.42,-11.821,1": "EPSG_4281",
        "0,0,4.5,0,0,0.554,0.2263": "EPSG_4322 EPSG_4720 EPSG_4984 EPSG_4985",
        "0,0,1.9,0,0,0.814,-0.38": "EPSG_4324 EPSG_4986 EPSG_4987",
        "43.822,-108.842,-119.585,1.455,-0.761,0.737,0.549": "EPSG_4284 ESRI_104135",
        "446.448,-125.157,542.06,0.15,0.247,0.842,-20.489": "EPSG_4277",
        "-282.1,-72.2,120,-1.529,0.145,-0.89,-4.46": "EPSG_4207 EPSG_4803",
        "347.175,1077.618,2623.677,33.9058,-70.6776,9.4013,186.0647": "EPSG_4688",
        "410.793,54.542,80.501,-2.5596,-2.3517,-0.6594,17.3218": "EPSG_4689",
        "278.3,93,474.5,7.889,0.05,-6.61,6.21": "EPSG_4273 EPSG_4817",
        "204.64,834.74,293.8": "EPSG_4240",
        "426.62,142.62,460.09,4.98,4.49,-12.42,-17.1": "ESRI_104131",
        "-104.1,-49.1,-9.9,0.971,-2.917,0.714,-11.68": "EPSG_4265 EPSG_4806",
        "-111.92,-87.85,114.5,1.875,0.202,0.219,0.032": "EPSG_4263",
        "-689.5937,623.84046,-65.93566,-0.02331,1.17094,-0.80054,5.88536": "EPSG_4298",
        "-253.4392,-148.452,386.5267,0.15605,0.43,-0.1013,-0.0424": "EPSG_4270",
        "-130,110,-13": "EPSG_4229",
        "-55.5,-348,-229.2": "EPSG_4220",
        "12.646,-155.176,-80.863": "EPSG_4214",
        "-345,3,223": "EPSG_4232",
        "-1.977,-13.06,-9.993,0.364,0.254,0.689,-1.037": "EPSG_4238",
        "-170,33,326": "EPSG_4168",
        "198,881,317": "EPSG_4131",
        "-0.9738,1.9453,0.5486,0.027551,0.010049,0.011359,0": "EPSG_4152 EPSG_4956 EPSG_4957",
        "-0.9102,2.0141,0.5602,0.029039,0.010065,0.010101,0": "EPSG_9075 EPSG_9072 EPSG_9073 EPSG_9074 EPSG_9070 EPSG_9071",
        "572.213,85.334,461.94,4.9732,1.529,5.2484,3.5378": "EPSG_5228 ESRI_104696 ESRI_104697 EPSG_5229",
        "485.021,169.465,483.839,7.786342,4.397554,4.102655,0": "EPSG_8351 ESRI_104648",
        "-127.62,-67.24,-47.04,-3.068,4.903,1.578,-1.06": "EPSG_4683 EPSG_4994 EPSG_4995",
        "1.16835,-1.42001,-2.24431,-0.00822,-0.05508,0.01818,0.23388": "EPSG_9294 EPSG_9292 EPSG_9293",
        "31.95,300.99,419.19": "EPSG_4212",
        "-44.183,-0.58,-38.489,2.3867,2.7072,-3.5196,-8.2703": "EPSG_4191",
        "52.684,-71.194,-13.975,-0.312,-0.1063,-0.3729,1.0191": "EPSG_4237",
        "-1.08,-0.27,-0.9,0,0,0.16,-0.12": "EPSG_4740 EPSG_4922 EPSG_4923",
        "419.3836,99.3335,591.3451,0.850389,1.817277,-7.862238,-0.99496": "EPSG_4124",
        "584.9636,107.7175,413.8067,1.1155,0.2824,-3.1384,7.9922": "EPSG_5681 EPSG_5828 EPSG_5830",
        "23.772,17.49,17.859,-0.3132,-1.85274,1.67299,-5.4262": "EPSG_4141",
        "-85.645,-273.077,-79.708,2.289,-1.421,2.532,3.194": "EPSG_4204",
        "226.702,-193.337,-35.371,-2.229,-4.391,9.238,0.9798": "EPSG_4319",
        "24.82,-131.21,-82.66,0,0,0.16,-0.12": "EPSG_4200",
        "-82.875,-57.097,-156.768,-2.158,1.524,-0.982,-0.359": "EPSG_4127",
        "674.374,15.056,405.346": "EPSG_4149 EPSG_4150 EPSG_4801",
        "-0.991,1.9072,0.5129,0.02579,0.00965,0.01166,0": "EPSG_4617 EPSG_4954 EPSG_4955",
        "-210.502,-66.902,-48.476,2.094,-15.067,-5.817,0.485": "EPSG_4663",
        "-211.939,137.626,58.3,-0.089,0.251,0.079,0.384": "EPSG_4664",
        "-105.854,165.589,-38.312,-0.003,-0.026,0.024,-0.048": "EPSG_4665",
        "631.392,-66.551,481.442,1.09,-4.445,-4.487,-4.43": "EPSG_4666 ESRI_104105 EPSG_4904",
        "-192.873,-39.382,-111.202,-0.00205,-0.0005,0.00335,0.0188": "EPSG_4756",
        "-179.483,-69.379,-27.584,-7.862,8.163,6.042,-13.925": "EPSG_4723",
        "8.853,-52.644,180.304,-0.393,-2.323,2.96,-24.081": "EPSG_4726",
        "-8.0,160.0,176.0": "EPSG_4267 OGC_CRS27",
        "-0.16959,0.35312,0.51846,0.03385,-0.16325,0.03446,0.03693": "EPSG_5365 EPSG_5363 EPSG_5364",
        "304.5,306.5,-318.1": "EPSG_4218 EPSG_4802",
        "-33.722,153.789,94.959,-8.581,-4.478,4.54,8.95": "EPSG_4242",
        "-292.295,248.758,429.447,4.9971,2.99,6.6906,1.0289": "EPSG_4216",
        "174.05,-25.49,112.57,0,0,0.554,0.2263": "EPSG_4673",
        "-124,-60,154": "EPSG_4202",
        "-117.763,-51.51,139.061,0.292,0.443,0.277,-0.191": "EPSG_4203",
        "595.48,121.69,515.35,4.115,-2.9383,0.853,-3.408": "EPSG_3819",
        "-93.799,-132.737,-219.073,-1.844,0.648,-6.37,-0.169": "EPSG_8694",
        "275.57,676.78,229.6": "EPSG_4145",
        "0.06155,-0.01087,-0.04019,0.039492,0.032722,0.032898,-0.009994": "EPSG_4283 EPSG_4938 EPSG_4939",
        "2.3287,-147.0425,-92.0802,-0.309248,0.324822,0.497299,5.689063": "EPSG_4317",
        "59.47,-5.04,187.44,0.47,-0.1,1.024,-4.5993": "EPSG_4272",
        "-307.7,265.3,-363.5": "EPSG_4248",
        "24,-121,-76": "EPSG_5561 EPSG_5558 EPSG_5560",
        "-0.293,766.95,87.713,0.195704,1.695068,3.473016,-0.039338": "EPSG_5233 ESRI_104693",
        "-86,-98,-119": "ESRI_104130 EPSG_4668",
        "682,-203,480": "ESRI_104102 EPSG_4805",
        "7,-10,-26": "ESRI_37207",
        "-100,-248,259": "EPSG_4675",
        "-89.121,-348.182,260.871": "ESRI_104109",
        "-185.583,-230.096,281.361": "ESRI_104112",
        "25.1,-275.6,222.6": "ESRI_104113",
        "0,12,6": "IGNF_WGS72G IGNF_WGS72 IGNF_WGS72GEO",
        "-168,-60,320": "IGNF_NTFG IGNF_NTF EPSG_4275 EPSG_4807 IGNF_NTFPGRAD IGNF_NTFP",
        "-127,-769,472": "IGNF_EFATE57G EPSG_4714 IGNF_EFATE57 IGNF_EFATE57GEO",
        "324.8,153.6,172.1": "IGNF_PGP50G IGNF_PGP50 IGNF_TERA50 IGNF_TERA50GEO IGNF_TERA50G",
        "94,-948,-1262": "IGNF_REUN47G IGNF_REUN47 IGNF_REUN47GEO IGNF_REUN49 IGNF_REUN49G EPSG_4626",
        "-186,230,110": "IGNF_CSG67G IGNF_CSG67 IGNF_CSG67GEO EPSG_4623",
        "-467,-16,-300": "IGNF_GUAD48G IGNF_GUAD48 IGNF_GUAD48GEO IGNF_GUADANN IGNF_GUADANNG",
        "162,117,154": "IGNF_TAHI51G IGNF_TAHI51 EPSG_4628",
        "65,342,77": "IGNF_TAHAAG IGNF_TAHAA IGNF_TAHAAGEO",
        "84,274,65": "IGNF_NUKU72G IGNF_NUKU72 IGNF_NUKU72GEO",
        "365,194,166": "IGNF_PETRELS72G IGNF_PETRELS72 EPSG_4636",
        "253,-133,-127": "IGNF_WALL78G IGNF_WALL78 IGNF_WALL78GEO",
        "-382,-59,-262": "IGNF_MAYO50G IGNF_MAYO50 IGNF_MAYO50GEO EPSG_4632",
        "-139,-967,436": "IGNF_TANNAG IGNF_TANNA",
        "-13,-348,292": "IGNF_IGN72G EPSG_4642 IGNF_IGN72 IGNF_IGN72GEO IGNF_OUVE72 IGNF_OUVE72G IGNF_OUVEA72 IGNF_OUVEA72G",
        "1118,23,66": "IGNF_ATIGG EPSG_4901 IGNF_ATI IGNF_ATIG",
        "150.57,158.33,118.32": "IGNF_FANGA84G IGNF_FANGA84",
        "202.13,174.6,-15.74": "IGNF_RUSAT84G IGNF_RUSAT84 IGNF_SAT84 IGNF_SAT84G",
        "126.74,300.1,-75.49": "IGNF_KAUE70G IGNF_KAUE70",
        "-10.8,-1.8,12.77": "IGNF_MOP90G IGNF_MOP90 IGNF_TETIA90 IGNF_TETIA90G",
        "338.08,212.58,-296.17": "IGNF_MHPF67G IGNF_MHPF67",
        "160.61,116.05,153.69": "IGNF_TAHI79G IGNF_TAHI79 IGNF_TAHI79GEO",
        "1.5,3.84,4.81": "IGNF_ANAA92G IGNF_ANAA92 IGNF_ANAA92GEO",
        "330.91,-13.92,58.56": "IGNF_MARQUI72G IGNF_MARQUI72",
        "143.6,197.82,74.05": "IGNF_APAT86G IGNF_APAT86 IGNF_TUAM86 IGNF_TUAM86G",
        "237.17,171.61,-77.84": "IGNF_TUBU69G IGNF_TUBU69",
        "11.363,424.148,373.13": "IGNF_STPM50G IGNF_STPM50 IGNF_STPM50GEO EPSG_4638",
        "-208.4058,-109.8777,-2.5764": "EPSG_4754 EPSG_4899 EPSG_4900",
        "372.87,149.23,585.29": "ESRI_104101",
        "0,-0.15,0.68": "EPSG_4693",
        "293.17,726.18,245.36": "EPSG_6207",
        "-133.63,-157.5,-158.62": "EPSG_4153",
        "-241.54,-163.64,396.06": "EPSG_4132",
        "-154.5,150.7,100.4": "EPSG_4221",
        "-80.7,-132.5,41.1": "EPSG_4266",
        "-70.9,-151.8,-41.4": "EPSG_4193",
        "-0.41,0.46,-0.35": "EPSG_5340 EPSG_5341 EPSG_5342",
        "-294.7,-200.1,525.5": "EPSG_4246",
        "-3.2,-5.7,2.8": "EPSG_4318",
        "-199.87,74.79,246.62": "EPSG_4121",
        "-260.1,5.5,432.2": "EPSG_4223 ESRI_37225 EPSG_4816",
        "-0.465,372.095,171.736": "EPSG_4158",
        "-128.16,-282.42,21.93": "EPSG_4285",
        "-404.78,685.68,45.47": "EPSG_4613 EPSG_4820",
        "195.671,332.517,274.607": "EPSG_4607",
        "-381.788,-57.501,-256.673": "EPSG_4475 EPSG_4472 EPSG_4473",
        "-157.84,308.54,-146.6": "EPSG_4208",
        "70.995,-335.916,262.898": "EPSG_4743",
        "-323.65,551.39,-491.22": "EPSG_4710",
        "-0.077,0.079,0.086": "EPSG_7881 EPSG_7879 EPSG_7880",
        "283.729,735.942,261.143": "EPSG_4682",
        "-156,-271,-189": "EPSG_4739",
        "-80.01,253.26,291.19": "EPSG_4679",
        "-56.263,16.136,-22.856": "EPSG_4750",
        "-10.18,-350.43,291.37": "EPSG_4644",
        "-103.746,-9.614,-255.95": "EPSG_4695",
        "-355,21,72": "EPSG_4292",
        "-61.702,284.488,472.052": "EPSG_4302",
        "-124.76,53,466.79": "EPSG_4143",
        "-153,153,307": "EPSG_4606",
        "-770.1,158.4,-498.2": "EPSG_4699",
        "-273.5,110.6,-357.9": "EPSG_4247",
        "8.88,184.86,106.69": "EPSG_4160",
        "-233.43,6.65,173.64": "EPSG_4161",
        "-9.5,122.9,138.2": "EPSG_9251",
        "-78.1,101.6,133.3": "EPSG_9253",
        "-198.383,-240.517,-107.909": "EPSG_4297 EPSG_4810",
        "-147,506,687": "EPSG_4301",
        "-59,-11,-52": "EPSG_4618",
        "44.585,-131.212,-39.544": "EPSG_4678 EPSG_4992 EPSG_4993",
        "-130,29,364": "EPSG_4250",
        "214,804,268": "EPSG_4144",
        "-17.51,-108.32,-62.39": "EPSG_4147",
        "-254.1,-5.36,-100.29": "EPSG_4259",
        "-76,-138,67": "EPSG_4164",
        "-378.873,676.002,-46.255": "EPSG_4211 EPSG_4813",
        "-422.651,-172.995,84.02": "EPSG_4182",
        "-143.87,243.37,-33.52": "EPSG_4224",
        "-205.57,168.77,-4.12": "EPSG_4225",
        "-67.35,3.88,-38.22": "EPSG_5527",
        "98,390,-22": "EPSG_4752",
        "-30,190,89": "EPSG_4310",
        "-192.26,65.72,132.08": "EPSG_9248",
        "124.5,-63.5,-281": "EPSG_4680",
        "-79.9,-158,-168.9": "EPSG_4701",
        "-146.21,112.63,4.05": "EPSG_4706",
        "-165,-11,206": "EPSG_4201",
        "-157,-2,-299": "EPSG_4210",
        "-104,167,-38": "EPSG_4183",
        "11,72,-101": "EPSG_4139",
        "-2,151,181": "EPSG_4717",
        "102,52,-38": "EPSG_4732",
        "-377,681,-50": "EPSG_4280",
        "-138,-105,-289": "EPSG_4209",
        "31,146,47": "EPSG_4261",
        "-73,46,-86": "EPSG_4658",
        "265.025,384.929,-194.046": "EPSG_4721",
        "-136,-108,-292": "EPSG_4222",
        "-255,-15,71": "EPSG_4601",
        "725,685,536": "EPSG_4602",
        "72,213.7,93": "EPSG_4603",
        "9,183,236": "EPSG_4605",
        "137,248,-430": "EPSG_4621",
        "-28,199,5": "EPSG_4657",
        "103.25,-100.4,-307.19": "EPSG_4316",
        "145,-187,103": "EPSG_4698",
        "-206.1,-174.7,-87.7": "EPSG_4192",
        "-265,120,-358": "EPSG_4311",
        "58,-283,-182": "EPSG_4135",
        "198,-226,-347": "ESRI_104138",
        "-11,851,5": "EPSG_4245",
        "-125,53,467": "EPSG_4142",
        "-106,-87,188": "EPSG_4213",
        "-133,-77,-51": "EPSG_4253",
        "-132,-110,-335": "EPSG_4129",
        "-77,-128,142": "EPSG_4713",
        "217,823,299": "EPSG_4239",
        "295,736,257": "EPSG_4146",
        "-83,37,124": "EPSG_4155",
        "-173,253,27": "EPSG_4165",
        "175,-38,113": "EPSG_4672",
        "-637,-549,-203": "EPSG_4236",
        "-90,40,88": "EPSG_4251",
        "-2,374,172": "EPSG_4271",
        "-88,4,101": "EPSG_4175",
        "298,-304,-375": "EPSG_4716",
        "-23,259,-9": "EPSG_4315",
        "-242.2,-144.9,370.3": "EPSG_4744",
        "-97,787,86": "EPSG_4244",
        "616,97,-251": "EPSG_4293",
        "260,12,-147": "EPSG_4736",
        "-235,-110,393": "EPSG_6883",
        "-63,176,185": "EPSG_6894",
        "-43,-163,45": "EPSG_4205",
        "41,-220,-134": "EPSG_4256",
        "639,405,60": "EPSG_4262",
        "174,359,365": "EPSG_4604",
        "-115,118,426": "EPSG_4169",
        "-106,-129,165": "EPSG_4620",
        "-203,141,53": "EPSG_4184",
        "-289,-124,60": "EPSG_4616",
        "-307,-92,127": "EPSG_9403 EPSG_4728",
        "-133,-321,50": "EPSG_4684",
        "-491,-22,435": "EPSG_4708",
        "114,-116,-333": "EPSG_4707",
        "145,75,-272": "EPSG_4709",
        "-205,107,53": "EPSG_4712",
        "124,-234,-25": "EPSG_4711",
        "230,-199,-752": "EPSG_4718 ESRI_37218",
        "211,147,111": "EPSG_4719",
        "208,-435,-229": "EPSG_4724",
        "189,-79,-202": "EPSG_4725",
        "647,1777,-1124": "EPSG_4735",
        "-794,119,-298": "EPSG_4722",
        "-632,438,-609": "EPSG_4734",
        "912,-58,1227": "EPSG_4727",
        "185,165,42": "EPSG_4729",
        "170,42,84": "EPSG_4730",
        "276,-57,149": "EPSG_4733",
        "-7,215,225": "ESRI_37240",
        "252,-209,-751": "ESRI_37221",
        "-123,-206,219": "ESRI_4305",
        "-73,-247,227": "ESRI_104139 EPSG_4304 EPSG_4811",
        "51,391,-36": "EPSG_4748",
        "-384,664,-48": "EPSG_4219",
        "-333,-222,114": "EPSG_4255",
        "-587.8,519.75,145.76": "EPSG_4257 EPSG_4804",
        "-963,510,-359": "EPSG_4646",
        "-24,-203,268": "EPSG_6881",
        "-183,-15,273": "EPSG_6882",
        "-104,-129,239": "EPSG_4715",
        "0,0,0": "IGNF_RGNCG EPSG_7683 IGNF_RGNC IGNF_RGNCGEO IGNF_RGNCGEODD EPSG_7681 EPSG_7682",
        "589,76,480": "EPSG_4818",
        "-189.6806,18.3463,-42.7695,-0.33746,-3.09264,2.53861,0.4598": "EPSG_9892 EPSG_9893 EPSG_4181",
        "-84,-97,-117": "IGNF_ED50 IGNF_ED50GEO IGNF_ED50G",
        "325,154,172": "EPSG_4637",
        "253,-132,-127": "EPSG_4639"
      };
      for (var towgs84 in towgs84s) {
        var keys = towgs84s[towgs84].split(" ");
        for (var i = 0; i < keys.length; i++) {
          datums[keys[i]] = { towgs84 };
        }
      }
      for (var key in datums) {
        var datum$1 = datums[key];
        if (!datum$1.datumName) {
          continue;
        }
        datums[datum$1.datumName] = datum$1;
      }
      function datum(datumCode, datum_params, a, b, es, ep2, nadgrids) {
        var out = {};
        out.datum_type = PJD_NODATUM;
        if (datum_params) {
          out.datum_type = PJD_WGS84;
          out.datum_params = datum_params.map(parseFloat);
          if (out.datum_params[0] !== 0 || out.datum_params[1] !== 0 || out.datum_params[2] !== 0) {
            out.datum_type = PJD_3PARAM;
          }
          if (out.datum_params.length > 3) {
            if (out.datum_params[3] !== 0 || out.datum_params[4] !== 0 || out.datum_params[5] !== 0 || out.datum_params[6] !== 0) {
              out.datum_type = PJD_7PARAM;
              out.datum_params[3] *= SEC_TO_RAD;
              out.datum_params[4] *= SEC_TO_RAD;
              out.datum_params[5] *= SEC_TO_RAD;
              out.datum_params[6] = out.datum_params[6] / 1e6 + 1;
            }
          }
        }
        if (nadgrids) {
          out.datum_type = PJD_GRIDSHIFT;
          out.grids = nadgrids;
        }
        out.a = a;
        out.b = b;
        out.es = es;
        out.ep2 = ep2;
        return out;
      }
      var loadedNadgrids = {};
      function nadgrid(key2, data, options) {
        if (data instanceof ArrayBuffer) {
          return readNTV2Grid(key2, data, options);
        }
        return { ready: readGeotiffGrid(key2, data) };
      }
      function readNTV2Grid(key2, data, options) {
        var includeErrorFields = true;
        if (options !== void 0 && options.includeErrorFields === false) {
          includeErrorFields = false;
        }
        var view = new DataView(data);
        var isLittleEndian = detectLittleEndian(view);
        var header = readHeader(view, isLittleEndian);
        var subgrids = readSubgrids(view, header, isLittleEndian, includeErrorFields);
        var nadgrid2 = { header, subgrids };
        loadedNadgrids[key2] = nadgrid2;
        return nadgrid2;
      }
      async function readGeotiffGrid(key2, tiff) {
        var subgrids = [];
        var subGridCount = await tiff.getImageCount();
        for (var subgridIndex = subGridCount - 1; subgridIndex >= 0; subgridIndex--) {
          var image = await tiff.getImage(subgridIndex);
          var rasters = await image.readRasters();
          var data = rasters;
          var lim = [image.getWidth(), image.getHeight()];
          var imageBBoxRadians = image.getBoundingBox().map(degreesToRadians);
          var modelPixelScale = typeof image.fileDirectory.getValue === "function" ? image.fileDirectory.getValue("ModelPixelScale") : (
            /** @type {any} */
            image.fileDirectory.ModelPixelScale
          );
          var del = [modelPixelScale[0], modelPixelScale[1]].map(degreesToRadians);
          var maxX = imageBBoxRadians[0] + (lim[0] - 1) * del[0];
          var minY = imageBBoxRadians[3] - (lim[1] - 1) * del[1];
          var latitudeOffsetBand = data[0];
          var longitudeOffsetBand = data[1];
          var nodes = [];
          for (let i2 = lim[1] - 1; i2 >= 0; i2--) {
            for (let j = lim[0] - 1; j >= 0; j--) {
              var index = i2 * lim[0] + j;
              nodes.push([-secondsToRadians(longitudeOffsetBand[index]), secondsToRadians(latitudeOffsetBand[index])]);
            }
          }
          subgrids.push({
            del,
            lim,
            ll: [-maxX, minY],
            cvs: nodes
          });
        }
        var tifGrid = {
          header: {
            nSubgrids: subGridCount
          },
          subgrids
        };
        loadedNadgrids[key2] = tifGrid;
        return tifGrid;
      }
      function getNadgrids(nadgrids) {
        if (nadgrids === void 0) {
          return null;
        }
        var grids = nadgrids.split(",");
        return grids.map(parseNadgridString);
      }
      function parseNadgridString(value) {
        if (value.length === 0) {
          return null;
        }
        var optional = value[0] === "@";
        if (optional) {
          value = value.slice(1);
        }
        if (value === "null") {
          return { name: "null", mandatory: !optional, grid: null, isNull: true };
        }
        return {
          name: value,
          mandatory: !optional,
          grid: loadedNadgrids[value] || null,
          isNull: false
        };
      }
      function degreesToRadians(degrees) {
        return degrees * Math.PI / 180;
      }
      function secondsToRadians(seconds) {
        return seconds / 3600 * Math.PI / 180;
      }
      function detectLittleEndian(view) {
        var nFields = view.getInt32(8, false);
        if (nFields === 11) {
          return false;
        }
        nFields = view.getInt32(8, true);
        if (nFields !== 11) {
          console.warn("Failed to detect nadgrid endian-ness, defaulting to little-endian");
        }
        return true;
      }
      function readHeader(view, isLittleEndian) {
        return {
          nFields: view.getInt32(8, isLittleEndian),
          nSubgridFields: view.getInt32(24, isLittleEndian),
          nSubgrids: view.getInt32(40, isLittleEndian),
          shiftType: decodeString(view, 56, 56 + 8).trim(),
          fromSemiMajorAxis: view.getFloat64(120, isLittleEndian),
          fromSemiMinorAxis: view.getFloat64(136, isLittleEndian),
          toSemiMajorAxis: view.getFloat64(152, isLittleEndian),
          toSemiMinorAxis: view.getFloat64(168, isLittleEndian)
        };
      }
      function decodeString(view, start2, end) {
        return String.fromCharCode.apply(null, new Uint8Array(view.buffer.slice(start2, end)));
      }
      function readSubgrids(view, header, isLittleEndian, includeErrorFields) {
        var gridOffset = 176;
        var grids = [];
        for (var i2 = 0; i2 < header.nSubgrids; i2++) {
          var subHeader = readGridHeader(view, gridOffset, isLittleEndian);
          var nodes = readGridNodes(view, gridOffset, subHeader, isLittleEndian, includeErrorFields);
          var lngColumnCount = Math.round(
            1 + (subHeader.upperLongitude - subHeader.lowerLongitude) / subHeader.longitudeInterval
          );
          var latColumnCount = Math.round(
            1 + (subHeader.upperLatitude - subHeader.lowerLatitude) / subHeader.latitudeInterval
          );
          grids.push({
            ll: [secondsToRadians(subHeader.lowerLongitude), secondsToRadians(subHeader.lowerLatitude)],
            del: [secondsToRadians(subHeader.longitudeInterval), secondsToRadians(subHeader.latitudeInterval)],
            lim: [lngColumnCount, latColumnCount],
            count: subHeader.gridNodeCount,
            cvs: mapNodes(nodes)
          });
          var rowSize = 16;
          if (includeErrorFields === false) {
            rowSize = 8;
          }
          gridOffset += 176 + subHeader.gridNodeCount * rowSize;
        }
        return grids;
      }
      function mapNodes(nodes) {
        return nodes.map(function(r) {
          return [secondsToRadians(r.longitudeShift), secondsToRadians(r.latitudeShift)];
        });
      }
      function readGridHeader(view, offset, isLittleEndian) {
        return {
          name: decodeString(view, offset + 8, offset + 16).trim(),
          parent: decodeString(view, offset + 24, offset + 24 + 8).trim(),
          lowerLatitude: view.getFloat64(offset + 72, isLittleEndian),
          upperLatitude: view.getFloat64(offset + 88, isLittleEndian),
          lowerLongitude: view.getFloat64(offset + 104, isLittleEndian),
          upperLongitude: view.getFloat64(offset + 120, isLittleEndian),
          latitudeInterval: view.getFloat64(offset + 136, isLittleEndian),
          longitudeInterval: view.getFloat64(offset + 152, isLittleEndian),
          gridNodeCount: view.getInt32(offset + 168, isLittleEndian)
        };
      }
      function readGridNodes(view, offset, gridHeader, isLittleEndian, includeErrorFields) {
        var nodesOffset = offset + 176;
        var gridRecordLength = 16;
        if (includeErrorFields === false) {
          gridRecordLength = 8;
        }
        var gridShiftRecords = [];
        for (var i2 = 0; i2 < gridHeader.gridNodeCount; i2++) {
          var record = {
            latitudeShift: view.getFloat32(nodesOffset + i2 * gridRecordLength, isLittleEndian),
            longitudeShift: view.getFloat32(nodesOffset + i2 * gridRecordLength + 4, isLittleEndian)
          };
          if (includeErrorFields !== false) {
            record.latitudeAccuracy = view.getFloat32(nodesOffset + i2 * gridRecordLength + 8, isLittleEndian);
            record.longitudeAccuracy = view.getFloat32(nodesOffset + i2 * gridRecordLength + 12, isLittleEndian);
          }
          gridShiftRecords.push(record);
        }
        return gridShiftRecords;
      }
      function Projection(srsCode, callback) {
        if (!(this instanceof Projection)) {
          return new Projection(srsCode);
        }
        this.forward = null;
        this.inverse = null;
        this.init = null;
        this.name;
        this.axis;
        this.names = null;
        this.title;
        callback = callback || function(error) {
          if (error) {
            throw error;
          }
        };
        var json = parse(srsCode);
        if (typeof json !== "object") {
          callback("Could not parse to valid json: " + srsCode);
          return;
        }
        var ourProj = Projection.projections.get(json.projName);
        if (!ourProj) {
          callback("Could not get projection name from: " + srsCode);
          return;
        }
        if (json.datumCode && json.datumCode !== "none") {
          var datumDef = match(datums, json.datumCode);
          if (datumDef) {
            json.datum_params = json.datum_params || (datumDef.towgs84 ? datumDef.towgs84.split(",") : null);
            json.ellps = datumDef.ellipse;
            json.datumName = datumDef.datumName ? datumDef.datumName : json.datumCode;
          }
        }
        json.axis = json.axis || "enu";
        json.ellps = json.ellps || "wgs84";
        json.lat1 = json.lat1 || json.lat0;
        json.x0 = json.x0 || 0;
        json.y0 = json.y0 || 0;
        json.lat0 = json.lat0 || 0;
        json.long0 = json.long0 || 0;
        var sphere_ = sphere(json.a, json.b, json.rf, json.ellps, json.sphere);
        var ecc = eccentricity(sphere_.a, sphere_.b, sphere_.rf, json.R_A);
        var nadgrids = getNadgrids(json.nadgrids);
        var datumObj = json.datum || datum(
          json.datumCode,
          json.datum_params,
          sphere_.a,
          sphere_.b,
          ecc.es,
          ecc.ep2,
          nadgrids
        );
        extend(this, json);
        extend(this, ourProj);
        this.a = sphere_.a;
        this.b = sphere_.b;
        this.rf = sphere_.rf;
        this.sphere = sphere_.sphere;
        this.es = ecc.es;
        this.e = ecc.e;
        this.ep2 = ecc.ep2;
        this.datum = datumObj;
        if ("init" in this && typeof this.init === "function") {
          this.init();
        }
        if (!this.k0) {
          this.k0 = 1;
        }
        callback(null, this);
      }
      Projection.projections = projections;
      Projection.projections.start();
      function compareDatums(source, dest) {
        if (source.datum_type !== dest.datum_type) {
          return false;
        } else if (source.a !== dest.a || Math.abs(source.es - dest.es) > 5e-11) {
          return false;
        } else if (source.datum_type === PJD_3PARAM) {
          return source.datum_params[0] === dest.datum_params[0] && source.datum_params[1] === dest.datum_params[1] && source.datum_params[2] === dest.datum_params[2];
        } else if (source.datum_type === PJD_7PARAM) {
          return source.datum_params[0] === dest.datum_params[0] && source.datum_params[1] === dest.datum_params[1] && source.datum_params[2] === dest.datum_params[2] && source.datum_params[3] === dest.datum_params[3] && source.datum_params[4] === dest.datum_params[4] && source.datum_params[5] === dest.datum_params[5] && source.datum_params[6] === dest.datum_params[6];
        } else {
          return true;
        }
      }
      function geodeticToGeocentric(p2, es, a) {
        var Longitude = p2.x;
        var Latitude = p2.y;
        var Height = p2.z ? p2.z : 0;
        var Rn;
        var Sin_Lat;
        var Sin2_Lat;
        var Cos_Lat;
        if (Latitude < -HALF_PI && Latitude > -1.001 * HALF_PI) {
          Latitude = -HALF_PI;
        } else if (Latitude > HALF_PI && Latitude < 1.001 * HALF_PI) {
          Latitude = HALF_PI;
        } else if (Latitude < -HALF_PI) {
          return { x: -Infinity, y: -Infinity, z: p2.z };
        } else if (Latitude > HALF_PI) {
          return { x: Infinity, y: Infinity, z: p2.z };
        }
        if (Longitude > Math.PI) {
          Longitude -= 2 * Math.PI;
        }
        Sin_Lat = Math.sin(Latitude);
        Cos_Lat = Math.cos(Latitude);
        Sin2_Lat = Sin_Lat * Sin_Lat;
        Rn = a / Math.sqrt(1 - es * Sin2_Lat);
        return {
          x: (Rn + Height) * Cos_Lat * Math.cos(Longitude),
          y: (Rn + Height) * Cos_Lat * Math.sin(Longitude),
          z: (Rn * (1 - es) + Height) * Sin_Lat
        };
      }
      function geocentricToGeodetic(p2, es, a, b) {
        var genau = 1e-12;
        var genau2 = genau * genau;
        var maxiter = 30;
        var P;
        var RR;
        var CT;
        var ST;
        var RX;
        var RK;
        var RN;
        var CPHI0;
        var SPHI0;
        var CPHI;
        var SPHI;
        var SDPHI;
        var iter;
        var X = p2.x;
        var Y = p2.y;
        var Z2 = p2.z ? p2.z : 0;
        var Longitude;
        var Latitude;
        var Height;
        P = Math.sqrt(X * X + Y * Y);
        RR = Math.sqrt(X * X + Y * Y + Z2 * Z2);
        if (P / a < genau) {
          Longitude = 0;
          if (RR / a < genau) {
            Latitude = HALF_PI;
            Height = -b;
            return {
              x: Longitude,
              y: Latitude,
              z: Height
            };
          }
        } else {
          Longitude = Math.atan2(Y, X);
        }
        CT = Z2 / RR;
        ST = P / RR;
        RX = 1 / Math.sqrt(1 - es * (2 - es) * ST * ST);
        CPHI0 = ST * (1 - es) * RX;
        SPHI0 = CT * RX;
        iter = 0;
        do {
          iter++;
          RN = a / Math.sqrt(1 - es * SPHI0 * SPHI0);
          Height = P * CPHI0 + Z2 * SPHI0 - RN * (1 - es * SPHI0 * SPHI0);
          RK = es * RN / (RN + Height);
          RX = 1 / Math.sqrt(1 - RK * (2 - RK) * ST * ST);
          CPHI = ST * (1 - RK) * RX;
          SPHI = CT * RX;
          SDPHI = SPHI * CPHI0 - CPHI * SPHI0;
          CPHI0 = CPHI;
          SPHI0 = SPHI;
        } while (SDPHI * SDPHI > genau2 && iter < maxiter);
        Latitude = Math.atan(SPHI / Math.abs(CPHI));
        return {
          x: Longitude,
          y: Latitude,
          z: Height
        };
      }
      function geocentricToWgs84(p2, datum_type, datum_params) {
        if (datum_type === PJD_3PARAM) {
          return {
            x: p2.x + datum_params[0],
            y: p2.y + datum_params[1],
            z: p2.z + datum_params[2]
          };
        } else if (datum_type === PJD_7PARAM) {
          var Dx_BF = datum_params[0];
          var Dy_BF = datum_params[1];
          var Dz_BF = datum_params[2];
          var Rx_BF = datum_params[3];
          var Ry_BF = datum_params[4];
          var Rz_BF = datum_params[5];
          var M_BF = datum_params[6];
          return {
            x: M_BF * (p2.x - Rz_BF * p2.y + Ry_BF * p2.z) + Dx_BF,
            y: M_BF * (Rz_BF * p2.x + p2.y - Rx_BF * p2.z) + Dy_BF,
            z: M_BF * (-Ry_BF * p2.x + Rx_BF * p2.y + p2.z) + Dz_BF
          };
        }
      }
      function geocentricFromWgs84(p2, datum_type, datum_params) {
        if (datum_type === PJD_3PARAM) {
          return {
            x: p2.x - datum_params[0],
            y: p2.y - datum_params[1],
            z: p2.z - datum_params[2]
          };
        } else if (datum_type === PJD_7PARAM) {
          var Dx_BF = datum_params[0];
          var Dy_BF = datum_params[1];
          var Dz_BF = datum_params[2];
          var Rx_BF = datum_params[3];
          var Ry_BF = datum_params[4];
          var Rz_BF = datum_params[5];
          var M_BF = datum_params[6];
          var x_tmp = (p2.x - Dx_BF) / M_BF;
          var y_tmp = (p2.y - Dy_BF) / M_BF;
          var z_tmp = (p2.z - Dz_BF) / M_BF;
          return {
            x: x_tmp + Rz_BF * y_tmp - Ry_BF * z_tmp,
            y: -Rz_BF * x_tmp + y_tmp + Rx_BF * z_tmp,
            z: Ry_BF * x_tmp - Rx_BF * y_tmp + z_tmp
          };
        }
      }
      function checkParams(type) {
        return type === PJD_3PARAM || type === PJD_7PARAM;
      }
      function datum_transform(source, dest, point) {
        if (compareDatums(source, dest)) {
          return point;
        }
        if (source.datum_type === PJD_NODATUM || dest.datum_type === PJD_NODATUM) {
          return point;
        }
        var source_a = source.a;
        var source_es = source.es;
        if (source.datum_type === PJD_GRIDSHIFT) {
          var gridShiftCode = applyGridShift(source, false, point);
          if (gridShiftCode !== 0) {
            return void 0;
          }
          source_a = SRS_WGS84_SEMIMAJOR;
          source_es = SRS_WGS84_ESQUARED;
        }
        var dest_a = dest.a;
        var dest_b = dest.b;
        var dest_es = dest.es;
        if (dest.datum_type === PJD_GRIDSHIFT) {
          dest_a = SRS_WGS84_SEMIMAJOR;
          dest_b = SRS_WGS84_SEMIMINOR;
          dest_es = SRS_WGS84_ESQUARED;
        }
        if (source_es === dest_es && source_a === dest_a && !checkParams(source.datum_type) && !checkParams(dest.datum_type)) {
          return point;
        }
        point = geodeticToGeocentric(point, source_es, source_a);
        if (checkParams(source.datum_type)) {
          point = geocentricToWgs84(point, source.datum_type, source.datum_params);
        }
        if (checkParams(dest.datum_type)) {
          point = geocentricFromWgs84(point, dest.datum_type, dest.datum_params);
        }
        point = geocentricToGeodetic(point, dest_es, dest_a, dest_b);
        if (dest.datum_type === PJD_GRIDSHIFT) {
          var destGridShiftResult = applyGridShift(dest, true, point);
          if (destGridShiftResult !== 0) {
            return void 0;
          }
        }
        return point;
      }
      function applyGridShift(source, inverse2, point) {
        if (source.grids === null || source.grids.length === 0) {
          console.log("Grid shift grids not found");
          return -1;
        }
        var input = { x: -point.x, y: point.y };
        var output = { x: Number.NaN, y: Number.NaN };
        var attemptedGrids = [];
        outer:
          for (var i2 = 0; i2 < source.grids.length; i2++) {
            var grid = source.grids[i2];
            attemptedGrids.push(grid.name);
            if (grid.isNull) {
              output = input;
              break;
            }
            if (grid.grid === null) {
              if (grid.mandatory) {
                console.log("Unable to find mandatory grid '" + grid.name + "'");
                return -1;
              }
              continue;
            }
            var subgrids = grid.grid.subgrids;
            for (var j = 0, jj = subgrids.length; j < jj; j++) {
              var subgrid = subgrids[j];
              var epsilon = (Math.abs(subgrid.del[1]) + Math.abs(subgrid.del[0])) / 1e4;
              var minX = subgrid.ll[0] - epsilon;
              var minY = subgrid.ll[1] - epsilon;
              var maxX = subgrid.ll[0] + (subgrid.lim[0] - 1) * subgrid.del[0] + epsilon;
              var maxY = subgrid.ll[1] + (subgrid.lim[1] - 1) * subgrid.del[1] + epsilon;
              if (minY > input.y || minX > input.x || maxY < input.y || maxX < input.x) {
                continue;
              }
              output = applySubgridShift(input, inverse2, subgrid);
              if (!isNaN(output.x)) {
                break outer;
              }
            }
          }
        if (isNaN(output.x)) {
          console.log("Failed to find a grid shift table for location '" + -input.x * R2D + " " + input.y * R2D + " tried: '" + attemptedGrids + "'");
          return -1;
        }
        point.x = -output.x;
        point.y = output.y;
        return 0;
      }
      function applySubgridShift(pin, inverse2, ct) {
        var val = { x: Number.NaN, y: Number.NaN };
        if (isNaN(pin.x)) {
          return val;
        }
        var tb = { x: pin.x, y: pin.y };
        tb.x -= ct.ll[0];
        tb.y -= ct.ll[1];
        tb.x = adjust_lon(tb.x - Math.PI) + Math.PI;
        var t = nadInterpolate(tb, ct);
        if (inverse2) {
          if (isNaN(t.x)) {
            return val;
          }
          t.x = tb.x - t.x;
          t.y = tb.y - t.y;
          var i2 = 9, tol = 1e-12;
          var dif, del;
          do {
            del = nadInterpolate(t, ct);
            if (isNaN(del.x)) {
              console.log("Inverse grid shift iteration failed, presumably at grid edge.  Using first approximation.");
              break;
            }
            dif = { x: tb.x - (del.x + t.x), y: tb.y - (del.y + t.y) };
            t.x += dif.x;
            t.y += dif.y;
          } while (i2-- && Math.abs(dif.x) > tol && Math.abs(dif.y) > tol);
          if (i2 < 0) {
            console.log("Inverse grid shift iterator failed to converge.");
            return val;
          }
          val.x = adjust_lon(t.x + ct.ll[0]);
          val.y = t.y + ct.ll[1];
        } else {
          if (!isNaN(t.x)) {
            val.x = pin.x + t.x;
            val.y = pin.y + t.y;
          }
        }
        return val;
      }
      function nadInterpolate(pin, ct) {
        var t = { x: pin.x / ct.del[0], y: pin.y / ct.del[1] };
        var indx = { x: Math.floor(t.x), y: Math.floor(t.y) };
        var frct = { x: t.x - 1 * indx.x, y: t.y - 1 * indx.y };
        var val = { x: Number.NaN, y: Number.NaN };
        var inx;
        if (indx.x < 0 || indx.x >= ct.lim[0]) {
          return val;
        }
        if (indx.y < 0 || indx.y >= ct.lim[1]) {
          return val;
        }
        inx = indx.y * ct.lim[0] + indx.x;
        var f00 = { x: ct.cvs[inx][0], y: ct.cvs[inx][1] };
        inx++;
        var f10 = { x: ct.cvs[inx][0], y: ct.cvs[inx][1] };
        inx += ct.lim[0];
        var f11 = { x: ct.cvs[inx][0], y: ct.cvs[inx][1] };
        inx--;
        var f01 = { x: ct.cvs[inx][0], y: ct.cvs[inx][1] };
        var m11 = frct.x * frct.y, m10 = frct.x * (1 - frct.y), m00 = (1 - frct.x) * (1 - frct.y), m01 = (1 - frct.x) * frct.y;
        val.x = m00 * f00.x + m10 * f10.x + m01 * f01.x + m11 * f11.x;
        val.y = m00 * f00.y + m10 * f10.y + m01 * f01.y + m11 * f11.y;
        return val;
      }
      var order = ["x", "y", "z"];
      function adjustAxisToEnu(crs, point) {
        const out = {};
        for (let i2 = 0, ii = crs.axis.length; i2 < ii; i2++) {
          if (i2 === 2 && point.z === void 0) {
            continue;
          }
          let v2 = point[order[i2]];
          switch (crs.axis[i2]) {
            case "e":
              out.x = v2;
              break;
            case "w":
              out.x = -v2;
              break;
            case "n":
              out.y = v2;
              break;
            case "s":
              out.y = -v2;
              break;
            case "u":
              out.z = v2;
              break;
            case "d":
              out.z = -v2;
              break;
            default:
              return null;
          }
        }
        return out;
      }
      function adjustAxisFromEnu(crs, point) {
        const out = (
          /** @type {import("./core").InterfaceCoordinates} */
          {}
        );
        for (let i2 = 0, ii = crs.axis.length; i2 < ii; i2++) {
          if (i2 === 2 && point.z === void 0) {
            continue;
          }
          switch (crs.axis[i2]) {
            case "e":
              out[order[i2]] = point.x;
              break;
            case "w":
              out[order[i2]] = -point.x;
              break;
            case "n":
              out[order[i2]] = point.y;
              break;
            case "s":
              out[order[i2]] = -point.y;
              break;
            case "u":
              out[order[i2]] = point.z;
              break;
            case "d":
              out[order[i2]] = -point.z;
              break;
            default:
              return null;
          }
        }
        return out;
      }
      function common(array) {
        var out = {
          x: array[0],
          y: array[1]
        };
        if (array.length > 2) {
          out.z = array[2];
        }
        if (array.length > 3) {
          out.m = array[3];
        }
        return out;
      }
      function checkSanity(point) {
        checkCoord(point.x);
        checkCoord(point.y);
      }
      function checkCoord(num) {
        if (typeof Number.isFinite === "function") {
          if (Number.isFinite(num)) {
            return;
          }
          throw new TypeError("coordinates must be finite numbers");
        }
        if (typeof num !== "number" || num !== num || !isFinite(num)) {
          throw new TypeError("coordinates must be finite numbers");
        }
      }
      function checkNotWGS(source, dest) {
        return (source.datum.datum_type === PJD_3PARAM || source.datum.datum_type === PJD_7PARAM || source.datum.datum_type === PJD_GRIDSHIFT) && dest.datumCode !== "WGS84" || (dest.datum.datum_type === PJD_3PARAM || dest.datum.datum_type === PJD_7PARAM || dest.datum.datum_type === PJD_GRIDSHIFT) && source.datumCode !== "WGS84";
      }
      var wgs84Def, wgs84Proj;
      function transformInternal(source, dest, point, enforceAxis) {
        var hasZ = point.z !== void 0;
        checkSanity(point);
        if (source.datum && dest.datum && checkNotWGS(source, dest)) {
          if (!wgs84Proj || wgs84Def !== defs("WGS84")) {
            wgs84Proj = new Projection("WGS84");
            wgs84Def = defs("WGS84");
          }
          point = transformInternal(source, wgs84Proj, point, enforceAxis);
          source = wgs84Proj;
        }
        if (enforceAxis && source.axis !== "enu") {
          point = adjustAxisToEnu(source, point);
        }
        if (source.projName === "longlat") {
          point = {
            x: point.x * D2R$1,
            y: point.y * D2R$1,
            z: point.z || 0
          };
        } else {
          if (source.to_meter) {
            point = {
              x: point.x * source.to_meter,
              y: point.y * source.to_meter,
              z: point.z || 0
            };
          }
          point = source.inverse(point);
          if (!point) {
            return;
          }
        }
        if (source.from_greenwich) {
          point.x += source.from_greenwich;
        }
        point = datum_transform(source.datum, dest.datum, point);
        if (!point) {
          return;
        }
        point = /** @type {import('./core').InterfaceCoordinates} */
        point;
        if (dest.from_greenwich) {
          point = {
            x: point.x - dest.from_greenwich,
            y: point.y,
            z: point.z || 0
          };
        }
        if (dest.projName === "longlat") {
          if (dest.long_wrap !== void 0) {
            point.x = dest.long_wrap + adjust_lon(point.x - dest.long_wrap);
          }
          point = {
            x: point.x * R2D,
            y: point.y * R2D,
            z: point.z || 0
          };
        } else {
          point = dest.forward(point);
          if (dest.to_meter) {
            point = {
              x: point.x / dest.to_meter,
              y: point.y / dest.to_meter,
              z: point.z || 0
            };
          }
        }
        if (enforceAxis && dest.axis !== "enu") {
          return adjustAxisFromEnu(dest, point);
        }
        if (point && !hasZ && dest.projName !== "geocent") {
          point = point.m === void 0 ? { x: point.x, y: point.y } : { x: point.x, y: point.y, m: point.m };
        }
        return point;
      }
      function transform(source, dest, point, enforceAxis) {
        var pt;
        if (Array.isArray(point)) {
          pt = common(point);
        } else {
          pt = { x: point.x, y: point.y, z: point.z, m: point.m };
        }
        return transformInternal(source, dest, pt, enforceAxis);
      }
      var wgs84 = Projection("WGS84");
      function transformer(from, to, coords, enforceAxis) {
        var out, geocent2, keys2;
        if (Array.isArray(coords)) {
          out = transformInternal(from, to, common(coords), enforceAxis) || { x: NaN, y: NaN };
          if (coords.length > 2) {
            geocent2 = typeof from.name !== "undefined" && from.name === "geocent" || typeof to.name !== "undefined" && to.name === "geocent";
            if (geocent2) {
              if (typeof out.z === "number") {
                return (
                  /** @type {T} */
                  [out.x, out.y, out.z].concat(coords.slice(3))
                );
              }
              return (
                /** @type {T} */
                [out.x, out.y, coords[2]].concat(coords.slice(3))
              );
            }
            if (enforceAxis && typeof out.z === "number") {
              return (
                /** @type {T} */
                [out.x, out.y, out.z].concat(coords.slice(3))
              );
            }
            return (
              /** @type {T} */
              [out.x, out.y].concat(coords.slice(2))
            );
          }
          return (
            /** @type {T} */
            [out.x, out.y]
          );
        } else {
          out = transformInternal(from, to, { x: coords.x, y: coords.y, z: coords.z, m: coords.m }, enforceAxis) || { x: NaN, y: NaN };
          keys2 = Object.keys(coords);
          if (keys2.length === 2) {
            return (
              /** @type {T} */
              out
            );
          }
          geocent2 = typeof from.name !== "undefined" && from.name === "geocent" || typeof to.name !== "undefined" && to.name === "geocent";
          keys2.forEach(function(key2) {
            if (key2 === "x" || key2 === "y") {
              return;
            }
            if (key2 === "z" && (geocent2 || enforceAxis)) {
              return;
            }
            out[key2] = coords[key2];
          });
          return (
            /** @type {T} */
            out
          );
        }
      }
      function checkProj(item) {
        if (item instanceof Projection) {
          return item;
        }
        if (typeof item === "object" && "oProj" in item) {
          return item.oProj;
        }
        return Projection(
          /** @type {string | PROJJSONDefinition} */
          item
        );
      }
      function proj4$1(fromProjOrToProj, toProjOrCoord, coord2) {
        var fromProj;
        var toProj;
        var single = false;
        var obj;
        if (typeof toProjOrCoord === "undefined") {
          toProj = checkProj(fromProjOrToProj);
          fromProj = wgs84;
          single = true;
        } else if (typeof /** @type {?} */
        toProjOrCoord.x !== "undefined" || Array.isArray(toProjOrCoord)) {
          coord2 = /** @type {T} */
          /** @type {?} */
          toProjOrCoord;
          toProj = checkProj(fromProjOrToProj);
          fromProj = wgs84;
          single = true;
        }
        if (!fromProj) {
          fromProj = checkProj(fromProjOrToProj);
        }
        if (!toProj) {
          toProj = checkProj(
            /** @type {string | PROJJSONDefinition | proj } */
            toProjOrCoord
          );
        }
        if (coord2) {
          return transformer(fromProj, toProj, coord2);
        } else {
          obj = {
            /**
             * @template {TemplateCoordinates} T
             * @param {T} coords
             * @param {boolean=} enforceAxis
             * @returns {T}
             */
            forward: function(coords, enforceAxis) {
              return transformer(fromProj, toProj, coords, enforceAxis);
            },
            /**
             * @template {TemplateCoordinates} T
             * @param {T} coords
             * @param {boolean=} enforceAxis
             * @returns {T}
             */
            inverse: function(coords, enforceAxis) {
              return transformer(toProj, fromProj, coords, enforceAxis);
            }
          };
          if (single) {
            obj.oProj = toProj;
          }
          return obj;
        }
      }
      var NUM_100K_SETS = 6;
      var SET_ORIGIN_COLUMN_LETTERS = "AJSAJS";
      var SET_ORIGIN_ROW_LETTERS = "AFAFAF";
      var A2 = 65;
      var I = 73;
      var O = 79;
      var V = 86;
      var Z = 90;
      var mgrs = {
        forward: forward$y,
        inverse: inverse$y,
        toPoint
      };
      function forward$y(ll, accuracy) {
        accuracy = accuracy || 5;
        return encode(LLtoUTM({
          lat: ll[1],
          lon: ll[0]
        }), accuracy);
      }
      function inverse$y(mgrs2) {
        var bbox = UTMtoLL(decode(mgrs2.toUpperCase()));
        if (bbox.lat && bbox.lon) {
          return [bbox.lon, bbox.lat, bbox.lon, bbox.lat];
        }
        return [bbox.left, bbox.bottom, bbox.right, bbox.top];
      }
      function toPoint(mgrs2) {
        var bbox = UTMtoLL(decode(mgrs2.toUpperCase()));
        if (bbox.lat && bbox.lon) {
          return [bbox.lon, bbox.lat];
        }
        return [(bbox.left + bbox.right) / 2, (bbox.top + bbox.bottom) / 2];
      }
      function degToRad(deg) {
        return deg * (Math.PI / 180);
      }
      function radToDeg(rad) {
        return 180 * (rad / Math.PI);
      }
      function LLtoUTM(ll) {
        var Lat = ll.lat;
        var Long = ll.lon;
        var a = 6378137;
        var eccSquared = 669438e-8;
        var k0 = 0.9996;
        var LongOrigin;
        var eccPrimeSquared;
        var N, T, C, A5, M2;
        var LatRad = degToRad(Lat);
        var LongRad = degToRad(Long);
        var LongOriginRad;
        var ZoneNumber;
        ZoneNumber = Math.floor((Long + 180) / 6) + 1;
        if (Long === 180) {
          ZoneNumber = 60;
        }
        if (Lat >= 56 && Lat < 64 && Long >= 3 && Long < 12) {
          ZoneNumber = 32;
        }
        if (Lat >= 72 && Lat < 84) {
          if (Long >= 0 && Long < 9) {
            ZoneNumber = 31;
          } else if (Long >= 9 && Long < 21) {
            ZoneNumber = 33;
          } else if (Long >= 21 && Long < 33) {
            ZoneNumber = 35;
          } else if (Long >= 33 && Long < 42) {
            ZoneNumber = 37;
          }
        }
        LongOrigin = (ZoneNumber - 1) * 6 - 180 + 3;
        LongOriginRad = degToRad(LongOrigin);
        eccPrimeSquared = eccSquared / (1 - eccSquared);
        N = a / Math.sqrt(1 - eccSquared * Math.sin(LatRad) * Math.sin(LatRad));
        T = Math.tan(LatRad) * Math.tan(LatRad);
        C = eccPrimeSquared * Math.cos(LatRad) * Math.cos(LatRad);
        A5 = Math.cos(LatRad) * (LongRad - LongOriginRad);
        M2 = a * ((1 - eccSquared / 4 - 3 * eccSquared * eccSquared / 64 - 5 * eccSquared * eccSquared * eccSquared / 256) * LatRad - (3 * eccSquared / 8 + 3 * eccSquared * eccSquared / 32 + 45 * eccSquared * eccSquared * eccSquared / 1024) * Math.sin(2 * LatRad) + (15 * eccSquared * eccSquared / 256 + 45 * eccSquared * eccSquared * eccSquared / 1024) * Math.sin(4 * LatRad) - 35 * eccSquared * eccSquared * eccSquared / 3072 * Math.sin(6 * LatRad));
        var UTMEasting = k0 * N * (A5 + (1 - T + C) * A5 * A5 * A5 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * eccPrimeSquared) * A5 * A5 * A5 * A5 * A5 / 120) + 5e5;
        var UTMNorthing = k0 * (M2 + N * Math.tan(LatRad) * (A5 * A5 / 2 + (5 - T + 9 * C + 4 * C * C) * A5 * A5 * A5 * A5 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * eccPrimeSquared) * A5 * A5 * A5 * A5 * A5 * A5 / 720));
        if (Lat < 0) {
          UTMNorthing += 1e7;
        }
        return {
          northing: Math.round(UTMNorthing),
          easting: Math.round(UTMEasting),
          zoneNumber: ZoneNumber,
          zoneLetter: getLetterDesignator(Lat)
        };
      }
      function UTMtoLL(utm2) {
        var UTMNorthing = utm2.northing;
        var UTMEasting = utm2.easting;
        var zoneLetter = utm2.zoneLetter;
        var zoneNumber = utm2.zoneNumber;
        if (zoneNumber < 0 || zoneNumber > 60) {
          return null;
        }
        var k0 = 0.9996;
        var a = 6378137;
        var eccSquared = 669438e-8;
        var eccPrimeSquared;
        var e1 = (1 - Math.sqrt(1 - eccSquared)) / (1 + Math.sqrt(1 - eccSquared));
        var N1, T1, C12, R1, D, M2;
        var LongOrigin;
        var mu, phi1Rad;
        var x = UTMEasting - 5e5;
        var y = UTMNorthing;
        if (zoneLetter < "N") {
          y -= 1e7;
        }
        LongOrigin = (zoneNumber - 1) * 6 - 180 + 3;
        eccPrimeSquared = eccSquared / (1 - eccSquared);
        M2 = y / k0;
        mu = M2 / (a * (1 - eccSquared / 4 - 3 * eccSquared * eccSquared / 64 - 5 * eccSquared * eccSquared * eccSquared / 256));
        phi1Rad = mu + (3 * e1 / 2 - 27 * e1 * e1 * e1 / 32) * Math.sin(2 * mu) + (21 * e1 * e1 / 16 - 55 * e1 * e1 * e1 * e1 / 32) * Math.sin(4 * mu) + 151 * e1 * e1 * e1 / 96 * Math.sin(6 * mu);
        N1 = a / Math.sqrt(1 - eccSquared * Math.sin(phi1Rad) * Math.sin(phi1Rad));
        T1 = Math.tan(phi1Rad) * Math.tan(phi1Rad);
        C12 = eccPrimeSquared * Math.cos(phi1Rad) * Math.cos(phi1Rad);
        R1 = a * (1 - eccSquared) / Math.pow(1 - eccSquared * Math.sin(phi1Rad) * Math.sin(phi1Rad), 1.5);
        D = x / (N1 * k0);
        var lat = phi1Rad - N1 * Math.tan(phi1Rad) / R1 * (D * D / 2 - (5 + 3 * T1 + 10 * C12 - 4 * C12 * C12 - 9 * eccPrimeSquared) * D * D * D * D / 24 + (61 + 90 * T1 + 298 * C12 + 45 * T1 * T1 - 252 * eccPrimeSquared - 3 * C12 * C12) * D * D * D * D * D * D / 720);
        lat = radToDeg(lat);
        var lon = (D - (1 + 2 * T1 + C12) * D * D * D / 6 + (5 - 2 * C12 + 28 * T1 - 3 * C12 * C12 + 8 * eccPrimeSquared + 24 * T1 * T1) * D * D * D * D * D / 120) / Math.cos(phi1Rad);
        lon = LongOrigin + radToDeg(lon);
        var result;
        if (utm2.accuracy) {
          var topRight = UTMtoLL({
            northing: utm2.northing + utm2.accuracy,
            easting: utm2.easting + utm2.accuracy,
            zoneLetter: utm2.zoneLetter,
            zoneNumber: utm2.zoneNumber
          });
          result = {
            top: topRight.lat,
            right: topRight.lon,
            bottom: lat,
            left: lon
          };
        } else {
          result = {
            lat,
            lon
          };
        }
        return result;
      }
      function getLetterDesignator(lat) {
        var LetterDesignator = "Z";
        if (84 >= lat && lat >= 72) {
          LetterDesignator = "X";
        } else if (72 > lat && lat >= 64) {
          LetterDesignator = "W";
        } else if (64 > lat && lat >= 56) {
          LetterDesignator = "V";
        } else if (56 > lat && lat >= 48) {
          LetterDesignator = "U";
        } else if (48 > lat && lat >= 40) {
          LetterDesignator = "T";
        } else if (40 > lat && lat >= 32) {
          LetterDesignator = "S";
        } else if (32 > lat && lat >= 24) {
          LetterDesignator = "R";
        } else if (24 > lat && lat >= 16) {
          LetterDesignator = "Q";
        } else if (16 > lat && lat >= 8) {
          LetterDesignator = "P";
        } else if (8 > lat && lat >= 0) {
          LetterDesignator = "N";
        } else if (0 > lat && lat >= -8) {
          LetterDesignator = "M";
        } else if (-8 > lat && lat >= -16) {
          LetterDesignator = "L";
        } else if (-16 > lat && lat >= -24) {
          LetterDesignator = "K";
        } else if (-24 > lat && lat >= -32) {
          LetterDesignator = "J";
        } else if (-32 > lat && lat >= -40) {
          LetterDesignator = "H";
        } else if (-40 > lat && lat >= -48) {
          LetterDesignator = "G";
        } else if (-48 > lat && lat >= -56) {
          LetterDesignator = "F";
        } else if (-56 > lat && lat >= -64) {
          LetterDesignator = "E";
        } else if (-64 > lat && lat >= -72) {
          LetterDesignator = "D";
        } else if (-72 > lat && lat >= -80) {
          LetterDesignator = "C";
        }
        return LetterDesignator;
      }
      function encode(utm2, accuracy) {
        var seasting = "00000" + utm2.easting, snorthing = "00000" + utm2.northing;
        return utm2.zoneNumber + utm2.zoneLetter + get100kID(utm2.easting, utm2.northing, utm2.zoneNumber) + seasting.substr(seasting.length - 5, accuracy) + snorthing.substr(snorthing.length - 5, accuracy);
      }
      function get100kID(easting, northing, zoneNumber) {
        var setParm = get100kSetForZone(zoneNumber);
        var setColumn = Math.floor(easting / 1e5);
        var setRow = Math.floor(northing / 1e5) % 20;
        return getLetter100kID(setColumn, setRow, setParm);
      }
      function get100kSetForZone(i2) {
        var setParm = i2 % NUM_100K_SETS;
        if (setParm === 0) {
          setParm = NUM_100K_SETS;
        }
        return setParm;
      }
      function getLetter100kID(column, row, parm) {
        var index = parm - 1;
        var colOrigin = SET_ORIGIN_COLUMN_LETTERS.charCodeAt(index);
        var rowOrigin = SET_ORIGIN_ROW_LETTERS.charCodeAt(index);
        var colInt = colOrigin + column - 1;
        var rowInt = rowOrigin + row;
        var rollover = false;
        if (colInt > Z) {
          colInt = colInt - Z + A2 - 1;
          rollover = true;
        }
        if (colInt === I || colOrigin < I && colInt > I || (colInt > I || colOrigin < I) && rollover) {
          colInt++;
        }
        if (colInt === O || colOrigin < O && colInt > O || (colInt > O || colOrigin < O) && rollover) {
          colInt++;
          if (colInt === I) {
            colInt++;
          }
        }
        if (colInt > Z) {
          colInt = colInt - Z + A2 - 1;
        }
        if (rowInt > V) {
          rowInt = rowInt - V + A2 - 1;
          rollover = true;
        } else {
          rollover = false;
        }
        if (rowInt === I || rowOrigin < I && rowInt > I || (rowInt > I || rowOrigin < I) && rollover) {
          rowInt++;
        }
        if (rowInt === O || rowOrigin < O && rowInt > O || (rowInt > O || rowOrigin < O) && rollover) {
          rowInt++;
          if (rowInt === I) {
            rowInt++;
          }
        }
        if (rowInt > V) {
          rowInt = rowInt - V + A2 - 1;
        }
        var twoLetter = String.fromCharCode(colInt) + String.fromCharCode(rowInt);
        return twoLetter;
      }
      function decode(mgrsString) {
        if (mgrsString && mgrsString.length === 0) {
          throw "MGRSPoint coverting from nothing";
        }
        var length = mgrsString.length;
        var hunK = null;
        var sb = "";
        var testChar;
        var i2 = 0;
        while (!/[A-Z]/.test(testChar = mgrsString.charAt(i2))) {
          if (i2 >= 2) {
            throw "MGRSPoint bad conversion from: " + mgrsString;
          }
          sb += testChar;
          i2++;
        }
        var zoneNumber = parseInt(sb, 10);
        if (i2 === 0 || i2 + 3 > length) {
          throw "MGRSPoint bad conversion from: " + mgrsString;
        }
        var zoneLetter = mgrsString.charAt(i2++);
        if (zoneLetter <= "A" || zoneLetter === "B" || zoneLetter === "Y" || zoneLetter >= "Z" || zoneLetter === "I" || zoneLetter === "O") {
          throw "MGRSPoint zone letter " + zoneLetter + " not handled: " + mgrsString;
        }
        hunK = mgrsString.substring(i2, i2 += 2);
        var set = get100kSetForZone(zoneNumber);
        var east100k = getEastingFromChar(hunK.charAt(0), set);
        var north100k = getNorthingFromChar(hunK.charAt(1), set);
        while (north100k < getMinNorthing(zoneLetter)) {
          north100k += 2e6;
        }
        var remainder = length - i2;
        if (remainder % 2 !== 0) {
          throw "MGRSPoint has to have an even number \nof digits after the zone letter and two 100km letters - front \nhalf for easting meters, second half for \nnorthing meters" + mgrsString;
        }
        var sep = remainder / 2;
        var sepEasting = 0;
        var sepNorthing = 0;
        var accuracyBonus, sepEastingString, sepNorthingString, easting, northing;
        if (sep > 0) {
          accuracyBonus = 1e5 / Math.pow(10, sep);
          sepEastingString = mgrsString.substring(i2, i2 + sep);
          sepEasting = parseFloat(sepEastingString) * accuracyBonus;
          sepNorthingString = mgrsString.substring(i2 + sep);
          sepNorthing = parseFloat(sepNorthingString) * accuracyBonus;
        }
        easting = sepEasting + east100k;
        northing = sepNorthing + north100k;
        return {
          easting,
          northing,
          zoneLetter,
          zoneNumber,
          accuracy: accuracyBonus
        };
      }
      function getEastingFromChar(e, set) {
        var curCol = SET_ORIGIN_COLUMN_LETTERS.charCodeAt(set - 1);
        var eastingValue = 1e5;
        var rewindMarker = false;
        while (curCol !== e.charCodeAt(0)) {
          curCol++;
          if (curCol === I) {
            curCol++;
          }
          if (curCol === O) {
            curCol++;
          }
          if (curCol > Z) {
            if (rewindMarker) {
              throw "Bad character: " + e;
            }
            curCol = A2;
            rewindMarker = true;
          }
          eastingValue += 1e5;
        }
        return eastingValue;
      }
      function getNorthingFromChar(n, set) {
        if (n > "V") {
          throw "MGRSPoint given invalid Northing " + n;
        }
        var curRow = SET_ORIGIN_ROW_LETTERS.charCodeAt(set - 1);
        var northingValue = 0;
        var rewindMarker = false;
        while (curRow !== n.charCodeAt(0)) {
          curRow++;
          if (curRow === I) {
            curRow++;
          }
          if (curRow === O) {
            curRow++;
          }
          if (curRow > V) {
            if (rewindMarker) {
              throw "Bad character: " + n;
            }
            curRow = A2;
            rewindMarker = true;
          }
          northingValue += 1e5;
        }
        return northingValue;
      }
      function getMinNorthing(zoneLetter) {
        var northing;
        switch (zoneLetter) {
          case "C":
            northing = 11e5;
            break;
          case "D":
            northing = 2e6;
            break;
          case "E":
            northing = 28e5;
            break;
          case "F":
            northing = 37e5;
            break;
          case "G":
            northing = 46e5;
            break;
          case "H":
            northing = 55e5;
            break;
          case "J":
            northing = 64e5;
            break;
          case "K":
            northing = 73e5;
            break;
          case "L":
            northing = 82e5;
            break;
          case "M":
            northing = 91e5;
            break;
          case "N":
            northing = 0;
            break;
          case "P":
            northing = 8e5;
            break;
          case "Q":
            northing = 17e5;
            break;
          case "R":
            northing = 26e5;
            break;
          case "S":
            northing = 35e5;
            break;
          case "T":
            northing = 44e5;
            break;
          case "U":
            northing = 53e5;
            break;
          case "V":
            northing = 62e5;
            break;
          case "W":
            northing = 7e6;
            break;
          case "X":
            northing = 79e5;
            break;
          default:
            northing = -1;
        }
        if (northing >= 0) {
          return northing;
        } else {
          throw "Invalid zone letter: " + zoneLetter;
        }
      }
      function Point(x, y, z) {
        if (!(this instanceof Point)) {
          return new Point(x, y, z);
        }
        if (Array.isArray(x)) {
          this.x = x[0];
          this.y = x[1];
          this.z = x[2] || 0;
        } else if (typeof x === "object") {
          this.x = x.x;
          this.y = x.y;
          this.z = x.z || 0;
        } else if (typeof x === "string" && typeof y === "undefined") {
          var coords = x.split(",");
          this.x = parseFloat(coords[0]);
          this.y = parseFloat(coords[1]);
          this.z = parseFloat(coords[2]) || 0;
        } else {
          this.x = x;
          this.y = y;
          this.z = z || 0;
        }
        console.warn("proj4.Point will be removed in version 3, use proj4.toPoint");
      }
      Point.fromMGRS = function(mgrsStr) {
        return new Point(toPoint(mgrsStr));
      };
      Point.prototype.toMGRS = function(accuracy) {
        return forward$y([this.x, this.y], accuracy);
      };
      var C00 = 1;
      var C02 = 0.25;
      var C04 = 0.046875;
      var C06 = 0.01953125;
      var C08 = 0.01068115234375;
      var C22 = 0.75;
      var C44 = 0.46875;
      var C46 = 0.013020833333333334;
      var C48 = 0.007120768229166667;
      var C66 = 0.3645833333333333;
      var C68 = 0.005696614583333333;
      var C88 = 0.3076171875;
      function pj_enfn(es) {
        var en = [];
        en[0] = C00 - es * (C02 + es * (C04 + es * (C06 + es * C08)));
        en[1] = es * (C22 - es * (C04 + es * (C06 + es * C08)));
        var t = es * es;
        en[2] = t * (C44 - es * (C46 + es * C48));
        t *= es;
        en[3] = t * (C66 - es * C68);
        en[4] = t * es * C88;
        return en;
      }
      function pj_mlfn(phi, sphi, cphi, en) {
        cphi *= sphi;
        sphi *= sphi;
        return en[0] * phi - cphi * (en[1] + sphi * (en[2] + sphi * (en[3] + sphi * en[4])));
      }
      var MAX_ITER$3 = 20;
      function pj_inv_mlfn(arg, es, en) {
        var k = 1 / (1 - es);
        var phi = arg;
        for (var i2 = MAX_ITER$3; i2; --i2) {
          var s = Math.sin(phi);
          var t = 1 - es * s * s;
          t = (pj_mlfn(phi, s, Math.cos(phi), en) - arg) * (t * Math.sqrt(t)) * k;
          phi -= t;
          if (Math.abs(t) < EPSLN) {
            return phi;
          }
        }
        return phi;
      }
      function init$A() {
        if (this.es) {
          this.en = pj_enfn(this.es);
          this.ml0 = pj_mlfn(this.lat0, Math.sin(this.lat0), Math.cos(this.lat0), this.en);
        }
      }
      function forward$x(p2) {
        var lon = p2.x;
        var lat = p2.y;
        var delta_lon = adjust_lon(lon - this.long0, this.over);
        var con;
        var x, y;
        var sin_phi = Math.sin(lat);
        var cos_phi = Math.cos(lat);
        if (!this.es) {
          var b = cos_phi * Math.sin(delta_lon);
          if (Math.abs(Math.abs(b) - 1) < EPSLN) {
            return 93;
          } else {
            x = 0.5 * this.a * this.k0 * Math.log((1 + b) / (1 - b)) + this.x0;
            y = cos_phi * Math.cos(delta_lon) / Math.sqrt(1 - Math.pow(b, 2));
            b = Math.abs(y);
            if (b >= 1) {
              if (b - 1 > EPSLN) {
                return 93;
              } else {
                y = 0;
              }
            } else {
              y = Math.acos(y);
            }
            if (lat < 0) {
              y = -y;
            }
            y = this.a * this.k0 * (y - this.lat0) + this.y0;
          }
        } else {
          var al = cos_phi * delta_lon;
          var als = Math.pow(al, 2);
          var c2 = this.ep2 * Math.pow(cos_phi, 2);
          var cs = Math.pow(c2, 2);
          var tq = Math.abs(cos_phi) > EPSLN ? Math.tan(lat) : 0;
          var t = Math.pow(tq, 2);
          var ts = Math.pow(t, 2);
          con = 1 - this.es * Math.pow(sin_phi, 2);
          al = al / Math.sqrt(con);
          var ml = pj_mlfn(lat, sin_phi, cos_phi, this.en);
          x = this.a * (this.k0 * al * (1 + als / 6 * (1 - t + c2 + als / 20 * (5 - 18 * t + ts + 14 * c2 - 58 * t * c2 + als / 42 * (61 + 179 * ts - ts * t - 479 * t))))) + this.x0;
          y = this.a * (this.k0 * (ml - this.ml0 + sin_phi * delta_lon * al / 2 * (1 + als / 12 * (5 - t + 9 * c2 + 4 * cs + als / 30 * (61 + ts - 58 * t + 270 * c2 - 330 * t * c2 + als / 56 * (1385 + 543 * ts - ts * t - 3111 * t)))))) + this.y0;
        }
        p2.x = x;
        p2.y = y;
        return p2;
      }
      function inverse$x(p2) {
        var con, phi;
        var lat, lon;
        var x = (p2.x - this.x0) * (1 / this.a);
        var y = (p2.y - this.y0) * (1 / this.a);
        if (!this.es) {
          var f = Math.exp(x / this.k0);
          var g = 0.5 * (f - 1 / f);
          var temp = this.lat0 + y / this.k0;
          var h = Math.cos(temp);
          con = Math.sqrt((1 - Math.pow(h, 2)) / (1 + Math.pow(g, 2)));
          lat = Math.asin(con);
          if (y < 0) {
            lat = -lat;
          }
          if (g === 0 && h === 0) {
            lon = 0;
          } else {
            lon = adjust_lon(Math.atan2(g, h) + this.long0, this.over);
          }
        } else {
          con = this.ml0 + y / this.k0;
          phi = pj_inv_mlfn(con, this.es, this.en);
          if (Math.abs(phi) < HALF_PI) {
            var sin_phi = Math.sin(phi);
            var cos_phi = Math.cos(phi);
            var tan_phi = Math.abs(cos_phi) > EPSLN ? Math.tan(phi) : 0;
            var c2 = this.ep2 * Math.pow(cos_phi, 2);
            var cs = Math.pow(c2, 2);
            var t = Math.pow(tan_phi, 2);
            var ts = Math.pow(t, 2);
            con = 1 - this.es * Math.pow(sin_phi, 2);
            var d = x * Math.sqrt(con) / this.k0;
            var ds = Math.pow(d, 2);
            con = con * tan_phi;
            lat = phi - con * ds / (1 - this.es) * 0.5 * (1 - ds / 12 * (5 + 3 * t - 9 * c2 * t + c2 - 4 * cs - ds / 30 * (61 + 90 * t - 252 * c2 * t + 45 * ts + 46 * c2 - ds / 56 * (1385 + 3633 * t + 4095 * ts + 1574 * ts * t))));
            lon = adjust_lon(this.long0 + d * (1 - ds / 6 * (1 + 2 * t + c2 - ds / 20 * (5 + 28 * t + 24 * ts + 8 * c2 * t + 6 * c2 - ds / 42 * (61 + 662 * t + 1320 * ts + 720 * ts * t)))) / cos_phi, this.over);
          } else {
            lat = HALF_PI * sign(y);
            lon = 0;
          }
        }
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$z = ["Fast_Transverse_Mercator", "Fast Transverse Mercator"];
      var tmerc_approx = {
        init: init$A,
        forward: forward$x,
        inverse: inverse$x,
        names: names$z
      };
      function sinh(x) {
        var r = Math.exp(x);
        r = (r - 1 / r) / 2;
        return r;
      }
      function hypot(x, y) {
        x = Math.abs(x);
        y = Math.abs(y);
        var a = Math.max(x, y);
        var b = Math.min(x, y) / (a ? a : 1);
        return a * Math.sqrt(1 + Math.pow(b, 2));
      }
      function log1py(x) {
        var y = 1 + x;
        var z = y - 1;
        return z === 0 ? x : x * Math.log(y) / z;
      }
      function asinhy(x) {
        var y = Math.abs(x);
        y = log1py(y * (1 + y / (hypot(1, y) + 1)));
        return x < 0 ? -y : y;
      }
      function gatg(pp, B, cos2B, sin2B) {
        var cos_2B = 2 * (cos2B === void 0 ? Math.cos(2 * B) : cos2B);
        var i2 = pp.length - 1;
        var h1 = pp[i2];
        var h2 = 0;
        var h;
        while (--i2 >= 0) {
          h = -h2 + cos_2B * h1 + pp[i2];
          h2 = h1;
          h1 = h;
        }
        return B + h * (sin2B === void 0 ? Math.sin(2 * B) : sin2B);
      }
      function clens(pp, arg_r) {
        var r = 2 * Math.cos(arg_r);
        var i2 = pp.length - 1;
        var hr1 = pp[i2];
        var hr2 = 0;
        var hr;
        while (--i2 >= 0) {
          hr = -hr2 + r * hr1 + pp[i2];
          hr2 = hr1;
          hr1 = hr;
        }
        return Math.sin(arg_r) * hr;
      }
      function cosh(x) {
        var r = Math.exp(x);
        r = (r + 1 / r) / 2;
        return r;
      }
      function clens_cmplx(pp, arg_r, arg_i) {
        var sin_arg_r = Math.sin(arg_r);
        var cos_arg_r = Math.cos(arg_r);
        var sinh_arg_i = sinh(arg_i);
        var cosh_arg_i = cosh(arg_i);
        var r = 2 * cos_arg_r * cosh_arg_i;
        var i2 = -2 * sin_arg_r * sinh_arg_i;
        var j = pp.length - 1;
        var hr = pp[j];
        var hi1 = 0;
        var hr1 = 0;
        var hi = 0;
        var hr2;
        var hi2;
        while (--j >= 0) {
          hr2 = hr1;
          hi2 = hi1;
          hr1 = hr;
          hi1 = hi;
          hr = -hr2 + r * hr1 - i2 * hi1 + pp[j];
          hi = -hi2 + i2 * hr1 + r * hi1;
        }
        r = sin_arg_r * cosh_arg_i;
        i2 = cos_arg_r * sinh_arg_i;
        return [r * hr - i2 * hi, r * hi + i2 * hr];
      }
      function init$z() {
        if (!this.approx && (isNaN(this.es) || this.es <= 0)) {
          throw new Error('Incorrect elliptical usage. Try using the +approx option in the proj string, or PROJECTION["Fast_Transverse_Mercator"] in the WKT.');
        }
        if (this.approx) {
          tmerc_approx.init.apply(this);
          this.forward = tmerc_approx.forward;
          this.inverse = tmerc_approx.inverse;
        }
        this.k0 = this.k0 !== void 0 ? this.k0 : 1;
        this.cgb = [];
        this.cbg = [];
        this.utg = [];
        this.gtu = [];
        var f = this.es / (1 + Math.sqrt(1 - this.es));
        var n = f / (2 - f);
        var np = n;
        this.cgb[0] = n * (2 + n * (-2 / 3 + n * (-2 + n * (116 / 45 + n * (26 / 45 + n * (-2854 / 675))))));
        this.cbg[0] = n * (-2 + n * (2 / 3 + n * (4 / 3 + n * (-82 / 45 + n * (32 / 45 + n * (4642 / 4725))))));
        np = np * n;
        this.cgb[1] = np * (7 / 3 + n * (-8 / 5 + n * (-227 / 45 + n * (2704 / 315 + n * (2323 / 945)))));
        this.cbg[1] = np * (5 / 3 + n * (-16 / 15 + n * (-13 / 9 + n * (904 / 315 + n * (-1522 / 945)))));
        np = np * n;
        this.cgb[2] = np * (56 / 15 + n * (-136 / 35 + n * (-1262 / 105 + n * (73814 / 2835))));
        this.cbg[2] = np * (-26 / 15 + n * (34 / 21 + n * (8 / 5 + n * (-12686 / 2835))));
        np = np * n;
        this.cgb[3] = np * (4279 / 630 + n * (-332 / 35 + n * (-399572 / 14175)));
        this.cbg[3] = np * (1237 / 630 + n * (-12 / 5 + n * (-24832 / 14175)));
        np = np * n;
        this.cgb[4] = np * (4174 / 315 + n * (-144838 / 6237));
        this.cbg[4] = np * (-734 / 315 + n * (109598 / 31185));
        np = np * n;
        this.cgb[5] = np * (601676 / 22275);
        this.cbg[5] = np * (444337 / 155925);
        np = Math.pow(n, 2);
        this.Qn = this.k0 / (1 + n) * (1 + np * (1 / 4 + np * (1 / 64 + np / 256)));
        this.utg[0] = n * (-0.5 + n * (2 / 3 + n * (-37 / 96 + n * (1 / 360 + n * (81 / 512 + n * (-96199 / 604800))))));
        this.gtu[0] = n * (0.5 + n * (-2 / 3 + n * (5 / 16 + n * (41 / 180 + n * (-127 / 288 + n * (7891 / 37800))))));
        this.utg[1] = np * (-1 / 48 + n * (-1 / 15 + n * (437 / 1440 + n * (-46 / 105 + n * (1118711 / 3870720)))));
        this.gtu[1] = np * (13 / 48 + n * (-3 / 5 + n * (557 / 1440 + n * (281 / 630 + n * (-1983433 / 1935360)))));
        np = np * n;
        this.utg[2] = np * (-17 / 480 + n * (37 / 840 + n * (209 / 4480 + n * (-5569 / 90720))));
        this.gtu[2] = np * (61 / 240 + n * (-103 / 140 + n * (15061 / 26880 + n * (167603 / 181440))));
        np = np * n;
        this.utg[3] = np * (-4397 / 161280 + n * (11 / 504 + n * (830251 / 7257600)));
        this.gtu[3] = np * (49561 / 161280 + n * (-179 / 168 + n * (6601661 / 7257600)));
        np = np * n;
        this.utg[4] = np * (-4583 / 161280 + n * (108847 / 3991680));
        this.gtu[4] = np * (34729 / 80640 + n * (-3418889 / 1995840));
        np = np * n;
        this.utg[5] = np * (-20648693 / 638668800);
        this.gtu[5] = np * (212378941 / 319334400);
        var Z2 = gatg(this.cbg, this.lat0);
        this.Zb = -this.Qn * (Z2 + clens(this.gtu, 2 * Z2));
      }
      function forward$w(p2) {
        var Ce = adjust_lon(p2.x - this.long0, this.over);
        var Cn = p2.y;
        Cn = gatg(this.cbg, Cn);
        var sin_Cn = Math.sin(Cn);
        var cos_Cn = Math.cos(Cn);
        var sin_Ce = Math.sin(Ce);
        var cos_Ce = Math.cos(Ce);
        Cn = Math.atan2(sin_Cn, cos_Ce * cos_Cn);
        Ce = asinhy(sin_Ce * cos_Cn / hypot(sin_Cn, cos_Cn * cos_Ce));
        var tmp = clens_cmplx(this.gtu, 2 * Cn, 2 * Ce);
        Cn = Cn + tmp[0];
        Ce = Ce + tmp[1];
        var x;
        var y;
        if (Math.abs(Ce) <= 2.623395162778) {
          x = this.a * (this.Qn * Ce) + this.x0;
          y = this.a * (this.Qn * Cn + this.Zb) + this.y0;
        } else {
          x = Infinity;
          y = Infinity;
        }
        p2.x = x;
        p2.y = y;
        return p2;
      }
      function inverse$w(p2) {
        var Ce = (p2.x - this.x0) * (1 / this.a);
        var Cn = (p2.y - this.y0) * (1 / this.a);
        Cn = (Cn - this.Zb) / this.Qn;
        Ce = Ce / this.Qn;
        var lon;
        var lat;
        if (Math.abs(Ce) <= 2.623395162778) {
          var tmp = clens_cmplx(this.utg, 2 * Cn, 2 * Ce);
          Cn = Cn + tmp[0];
          Ce = Ce + tmp[1];
          var sinh_Ce = sinh(Ce);
          var sin_Cn = Math.sin(Cn);
          var cos_Cn = Math.cos(Cn);
          var h = hypot(sinh_Ce, cos_Cn);
          Ce = Math.atan2(sinh_Ce, cos_Cn);
          Cn = Math.atan2(sin_Cn, h);
          lon = adjust_lon(Ce + this.long0, this.over);
          var r2 = sin_Cn * sin_Cn + h * h;
          lat = gatg(this.cgb, Cn, (h * h - sin_Cn * sin_Cn) / r2, 2 * sin_Cn * h / r2);
        } else {
          lon = Infinity;
          lat = Infinity;
        }
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$y = ["Extended_Transverse_Mercator", "Extended Transverse Mercator", "etmerc"];
      var etmerc = {
        init: init$z,
        forward: forward$w,
        inverse: inverse$w,
        names: names$y
      };
      function init$y() {
        var impl = this.approx || this.es === 0 ? tmerc_approx : etmerc;
        impl.init.apply(this);
        this.forward = impl.forward;
        this.inverse = impl.inverse;
        if (/south[\W_]*orientated/i.test(this.projName)) {
          this.x0 = -this.x0;
          this.y0 = -this.y0;
          if (this.axis === "enu") {
            this.axis = "wsu";
          }
        }
      }
      var names$x = ["Transverse_Mercator", "Transverse Mercator", "Gauss Kruger", "Gauss_Kruger", "Transverse_Mercator_South_Orientated", "tmerc"];
      var tmerc = {
        init: init$y,
        names: names$x
      };
      function adjust_zone(zone, lon) {
        if (zone === void 0) {
          zone = Math.floor((adjust_lon(lon) + Math.PI) * 30 / Math.PI) + 1;
          if (zone < 0) {
            return 0;
          } else if (zone > 60) {
            return 60;
          }
        }
        return zone;
      }
      var dependsOn = "etmerc";
      function init$x() {
        var zone = adjust_zone(this.zone, this.long0);
        if (zone === void 0) {
          throw new Error("unknown utm zone");
        }
        this.lat0 = 0;
        this.long0 = (6 * Math.abs(zone) - 183) * D2R$1;
        this.x0 = 5e5;
        this.y0 = this.utmSouth ? 1e7 : 0;
        this.k0 = 0.9996;
        etmerc.init.apply(this);
        this.forward = etmerc.forward;
        this.inverse = etmerc.inverse;
      }
      var names$w = ["Universal Transverse Mercator System", "utm"];
      var utm = {
        init: init$x,
        names: names$w,
        dependsOn
      };
      function srat(esinp, exp) {
        return Math.pow((1 - esinp) / (1 + esinp), exp);
      }
      var MAX_ITER$2 = 20;
      function init$w() {
        var sphi = Math.sin(this.lat0);
        var cphi = Math.cos(this.lat0);
        cphi *= cphi;
        this.rc = Math.sqrt(1 - this.es) / (1 - this.es * sphi * sphi);
        this.C = Math.sqrt(1 + this.es * cphi * cphi / (1 - this.es));
        this.phic0 = Math.asin(sphi / this.C);
        this.ratexp = 0.5 * this.C * this.e;
        this.K = Math.tan(0.5 * this.phic0 + FORTPI) / (Math.pow(Math.tan(0.5 * this.lat0 + FORTPI), this.C) * srat(this.e * sphi, this.ratexp));
      }
      function forward$v(p2) {
        var lon = p2.x;
        var lat = p2.y;
        p2.y = 2 * Math.atan(this.K * Math.pow(Math.tan(0.5 * lat + FORTPI), this.C) * srat(this.e * Math.sin(lat), this.ratexp)) - HALF_PI;
        p2.x = this.C * lon;
        return p2;
      }
      function inverse$v(p2) {
        var DEL_TOL = 1e-14;
        var lon = p2.x / this.C;
        var lat = p2.y;
        var num = Math.pow(Math.tan(0.5 * lat + FORTPI) / this.K, 1 / this.C);
        for (var i2 = MAX_ITER$2; i2 > 0; --i2) {
          lat = 2 * Math.atan(num * srat(this.e * Math.sin(p2.y), -0.5 * this.e)) - HALF_PI;
          if (Math.abs(lat - p2.y) < DEL_TOL) {
            break;
          }
          p2.y = lat;
        }
        if (!i2) {
          return null;
        }
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var gauss = {
        init: init$w,
        forward: forward$v,
        inverse: inverse$v
      };
      function init$v() {
        gauss.init.apply(this);
        if (!this.rc) {
          return;
        }
        this.sinc0 = Math.sin(this.phic0);
        this.cosc0 = Math.cos(this.phic0);
        this.R2 = 2 * this.rc;
        if (!this.title) {
          this.title = "Oblique Stereographic Alternative";
        }
      }
      function forward$u(p2) {
        var sinc, cosc, cosl, k;
        p2.x = adjust_lon(p2.x - this.long0, this.over);
        gauss.forward.apply(this, [p2]);
        sinc = Math.sin(p2.y);
        cosc = Math.cos(p2.y);
        cosl = Math.cos(p2.x);
        k = this.k0 * this.R2 / (1 + this.sinc0 * sinc + this.cosc0 * cosc * cosl);
        p2.x = k * cosc * Math.sin(p2.x);
        p2.y = k * (this.cosc0 * sinc - this.sinc0 * cosc * cosl);
        p2.x = this.a * p2.x + this.x0;
        p2.y = this.a * p2.y + this.y0;
        return p2;
      }
      function inverse$u(p2) {
        var sinc, cosc, lon, lat, rho;
        p2.x = (p2.x - this.x0) / this.a;
        p2.y = (p2.y - this.y0) / this.a;
        p2.x /= this.k0;
        p2.y /= this.k0;
        if (rho = hypot(p2.x, p2.y)) {
          var c2 = 2 * Math.atan2(rho, this.R2);
          sinc = Math.sin(c2);
          cosc = Math.cos(c2);
          lat = Math.asin(cosc * this.sinc0 + p2.y * sinc * this.cosc0 / rho);
          lon = Math.atan2(p2.x * sinc, rho * this.cosc0 * cosc - p2.y * this.sinc0 * sinc);
        } else {
          lat = this.phic0;
          lon = 0;
        }
        p2.x = lon;
        p2.y = lat;
        gauss.inverse.apply(this, [p2]);
        p2.x = adjust_lon(p2.x + this.long0, this.over);
        return p2;
      }
      var names$v = ["Stereographic_North_Pole", "Oblique_Stereographic", "sterea", "Oblique Stereographic Alternative", "Double_Stereographic"];
      var sterea = {
        init: init$v,
        forward: forward$u,
        inverse: inverse$u,
        names: names$v
      };
      function ssfn_(phit, sinphi, eccen) {
        sinphi *= eccen;
        return Math.tan(0.5 * (HALF_PI + phit)) * Math.pow((1 - sinphi) / (1 + sinphi), 0.5 * eccen);
      }
      function init$u() {
        this.coslat0 = Math.cos(this.lat0);
        this.sinlat0 = Math.sin(this.lat0);
        if (this.sphere) {
          if (!isNaN(this.lat_ts) && Math.abs(this.coslat0) <= EPSLN) {
            this.k0 = 0.5 * (1 + sign(this.lat0) * Math.sin(this.lat_ts));
          }
        } else {
          if (Math.abs(this.coslat0) <= EPSLN) {
            if (this.lat0 > 0) {
              this.con = 1;
            } else {
              this.con = -1;
            }
          }
          this.cons = Math.sqrt(Math.pow(1 + this.e, 1 + this.e) * Math.pow(1 - this.e, 1 - this.e));
          if (!isNaN(this.lat_ts) && Math.abs(this.coslat0) <= EPSLN && Math.abs(Math.cos(this.lat_ts)) > EPSLN) {
            this.k0 = 0.5 * this.cons * msfnz(this.e, Math.sin(this.lat_ts), Math.cos(this.lat_ts)) / tsfnz(this.e, this.con * this.lat_ts, this.con * Math.sin(this.lat_ts));
          }
          this.ms1 = msfnz(this.e, this.sinlat0, this.coslat0);
          this.X0 = 2 * Math.atan(ssfn_(this.lat0, this.sinlat0, this.e)) - HALF_PI;
          this.cosX0 = Math.cos(this.X0);
          this.sinX0 = Math.sin(this.X0);
        }
      }
      function forward$t(p2) {
        var lon = p2.x;
        var lat = p2.y;
        var sinlat = Math.sin(lat);
        var coslat = Math.cos(lat);
        var A5, X, sinX, cosX, ts, rh;
        var dlon = adjust_lon(lon - this.long0, this.over);
        if (Math.abs(Math.abs(lon - this.long0) - Math.PI) <= EPSLN && Math.abs(lat + this.lat0) <= EPSLN) {
          p2.x = NaN;
          p2.y = NaN;
          return p2;
        }
        if (this.sphere) {
          A5 = 2 * this.k0 / (1 + this.sinlat0 * sinlat + this.coslat0 * coslat * Math.cos(dlon));
          p2.x = this.a * A5 * coslat * Math.sin(dlon) + this.x0;
          p2.y = this.a * A5 * (this.coslat0 * sinlat - this.sinlat0 * coslat * Math.cos(dlon)) + this.y0;
          return p2;
        } else {
          X = 2 * Math.atan(ssfn_(lat, sinlat, this.e)) - HALF_PI;
          cosX = Math.cos(X);
          sinX = Math.sin(X);
          if (Math.abs(this.coslat0) <= EPSLN) {
            ts = tsfnz(this.e, lat * this.con, this.con * sinlat);
            rh = 2 * this.a * this.k0 * ts / this.cons;
            p2.x = this.x0 + rh * Math.sin(lon - this.long0);
            p2.y = this.y0 - this.con * rh * Math.cos(lon - this.long0);
            return p2;
          } else if (Math.abs(this.sinlat0) < EPSLN) {
            A5 = 2 * this.a * this.k0 / (1 + cosX * Math.cos(dlon));
            p2.y = A5 * sinX;
          } else {
            A5 = 2 * this.a * this.k0 * this.ms1 / (this.cosX0 * (1 + this.sinX0 * sinX + this.cosX0 * cosX * Math.cos(dlon)));
            p2.y = A5 * (this.cosX0 * sinX - this.sinX0 * cosX * Math.cos(dlon)) + this.y0;
          }
          p2.x = A5 * cosX * Math.sin(dlon) + this.x0;
        }
        return p2;
      }
      function inverse$t(p2) {
        p2.x -= this.x0;
        p2.y -= this.y0;
        var lon, lat, ts, ce, Chi;
        var rh = Math.sqrt(p2.x * p2.x + p2.y * p2.y);
        if (this.sphere) {
          var c2 = 2 * Math.atan(rh / (2 * this.a * this.k0));
          lon = this.long0;
          lat = this.lat0;
          if (rh <= EPSLN) {
            p2.x = lon;
            p2.y = lat;
            return p2;
          }
          lat = Math.asin(Math.cos(c2) * this.sinlat0 + p2.y * Math.sin(c2) * this.coslat0 / rh);
          if (Math.abs(this.coslat0) < EPSLN) {
            if (this.lat0 > 0) {
              lon = adjust_lon(this.long0 + Math.atan2(p2.x, -1 * p2.y), this.over);
            } else {
              lon = adjust_lon(this.long0 + Math.atan2(p2.x, p2.y), this.over);
            }
          } else {
            lon = adjust_lon(this.long0 + Math.atan2(p2.x * Math.sin(c2), rh * this.coslat0 * Math.cos(c2) - p2.y * this.sinlat0 * Math.sin(c2)), this.over);
          }
          p2.x = lon;
          p2.y = lat;
          return p2;
        } else {
          if (Math.abs(this.coslat0) <= EPSLN) {
            if (rh <= EPSLN) {
              lat = this.lat0;
              lon = this.long0;
              p2.x = lon;
              p2.y = lat;
              return p2;
            }
            p2.x *= this.con;
            p2.y *= this.con;
            ts = rh * this.cons / (2 * this.a * this.k0);
            lat = this.con * phi2z(this.e, ts);
            lon = this.con * adjust_lon(this.con * this.long0 + Math.atan2(p2.x, -1 * p2.y), this.over);
          } else {
            ce = 2 * Math.atan(rh * this.cosX0 / (2 * this.a * this.k0 * this.ms1));
            lon = this.long0;
            if (rh <= EPSLN) {
              Chi = this.X0;
            } else {
              Chi = Math.asin(Math.cos(ce) * this.sinX0 + p2.y * Math.sin(ce) * this.cosX0 / rh);
              lon = adjust_lon(this.long0 + Math.atan2(p2.x * Math.sin(ce), rh * this.cosX0 * Math.cos(ce) - p2.y * this.sinX0 * Math.sin(ce)), this.over);
            }
            lat = -1 * phi2z(this.e, Math.tan(0.5 * (HALF_PI + Chi)));
          }
        }
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$u = ["stere", "Stereographic_South_Pole", "Polar_Stereographic_variant_A", "Polar_Stereographic_variant_B", "Polar_Stereographic"];
      var stere = {
        init: init$u,
        forward: forward$t,
        inverse: inverse$t,
        names: names$u,
        ssfn_
      };
      function init$t() {
        if (!this.k0) {
          this.k0 = 1;
        }
        var phy0 = this.lat0;
        this.lambda0 = this.long0;
        var sinPhy0 = Math.sin(phy0);
        var semiMajorAxis = this.a;
        var invF = this.rf;
        var flattening = 1 / invF;
        var e2 = 2 * flattening - Math.pow(flattening, 2);
        var e = this.e = Math.sqrt(e2);
        this.R = this.k0 * semiMajorAxis * Math.sqrt(1 - e2) / (1 - e2 * Math.pow(sinPhy0, 2));
        this.alpha = Math.sqrt(1 + e2 / (1 - e2) * Math.pow(Math.cos(phy0), 4));
        this.b0 = Math.asin(sinPhy0 / this.alpha);
        var k1 = Math.log(Math.tan(Math.PI / 4 + this.b0 / 2));
        var k2 = Math.log(Math.tan(Math.PI / 4 + phy0 / 2));
        var k3 = Math.log((1 + e * sinPhy0) / (1 - e * sinPhy0));
        this.K = k1 - this.alpha * k2 + this.alpha * e / 2 * k3;
      }
      function forward$s(p2) {
        var Sa1 = Math.log(Math.tan(Math.PI / 4 - p2.y / 2));
        var Sa2 = this.e / 2 * Math.log((1 + this.e * Math.sin(p2.y)) / (1 - this.e * Math.sin(p2.y)));
        var S = -this.alpha * (Sa1 + Sa2) + this.K;
        var b = 2 * (Math.atan(Math.exp(S)) - Math.PI / 4);
        var I2 = this.alpha * (p2.x - this.lambda0);
        var rotI = Math.atan(Math.sin(I2) / (Math.sin(this.b0) * Math.tan(b) + Math.cos(this.b0) * Math.cos(I2)));
        var rotB = Math.asin(Math.cos(this.b0) * Math.sin(b) - Math.sin(this.b0) * Math.cos(b) * Math.cos(I2));
        p2.y = this.R / 2 * Math.log((1 + Math.sin(rotB)) / (1 - Math.sin(rotB))) + this.y0;
        p2.x = this.R * rotI + this.x0;
        return p2;
      }
      function inverse$s(p2) {
        var Y = p2.x - this.x0;
        var X = p2.y - this.y0;
        var rotI = Y / this.R;
        var rotB = 2 * (Math.atan(Math.exp(X / this.R)) - Math.PI / 4);
        var b = Math.asin(Math.cos(this.b0) * Math.sin(rotB) + Math.sin(this.b0) * Math.cos(rotB) * Math.cos(rotI));
        var I2 = Math.atan(Math.sin(rotI) / (Math.cos(this.b0) * Math.cos(rotI) - Math.sin(this.b0) * Math.tan(rotB)));
        var lambda = this.lambda0 + I2 / this.alpha;
        var S = 0;
        var phy = b;
        var prevPhy = -1e3;
        var iteration = 0;
        while (Math.abs(phy - prevPhy) > 1e-7) {
          if (++iteration > 20) {
            return;
          }
          S = 1 / this.alpha * (Math.log(Math.tan(Math.PI / 4 + b / 2)) - this.K) + this.e * Math.log(Math.tan(Math.PI / 4 + Math.asin(this.e * Math.sin(phy)) / 2));
          prevPhy = phy;
          phy = 2 * Math.atan(Math.exp(S)) - Math.PI / 2;
        }
        p2.x = lambda;
        p2.y = phy;
        return p2;
      }
      var names$t = ["somerc"];
      var somerc = {
        init: init$t,
        forward: forward$s,
        inverse: inverse$s,
        names: names$t
      };
      var TOL = 1e-7;
      function isTypeA(P) {
        var typeAProjections = ["Hotine_Oblique_Mercator", "Hotine_Oblique_Mercator_variant_A", "Hotine_Oblique_Mercator_Azimuth_Natural_Origin"];
        var projectionName = typeof P.projName === "object" ? Object.keys(P.projName)[0] : P.projName;
        return "no_uoff" in P || "no_off" in P || typeAProjections.indexOf(projectionName) !== -1 || typeAProjections.indexOf(getNormalizedProjName(projectionName)) !== -1;
      }
      function init$s() {
        var con, com, cosph0, D, F, H, L, sinph0, p2, J, gamma = 0, gamma0, lamc = 0, lam1 = 0, lam2 = 0, phi1 = 0, phi2 = 0, alpha_c = 0;
        if (!this.k0) {
          this.k0 = 1;
        }
        this.no_off = isTypeA(this);
        this.no_rot = "no_rot" in this;
        var alp = false;
        if ("alpha" in this) {
          alp = true;
        }
        var gam = false;
        if ("rectified_grid_angle" in this) {
          gam = true;
        }
        if (alp) {
          alpha_c = this.alpha;
        }
        if (gam) {
          gamma = this.rectified_grid_angle;
          if (!alp) {
            alpha_c = 0;
            alp = true;
          }
        }
        if (alp || gam) {
          lamc = this.longc;
        } else {
          lam1 = this.long1;
          phi1 = this.lat1;
          lam2 = this.long2;
          phi2 = this.lat2;
          if (Math.abs(phi1 - phi2) <= TOL || (con = Math.abs(phi1)) <= TOL || Math.abs(con - HALF_PI) <= TOL || Math.abs(Math.abs(this.lat0) - HALF_PI) <= TOL || Math.abs(Math.abs(phi2) - HALF_PI) <= TOL) {
            throw new Error();
          }
        }
        var one_es = 1 - this.es;
        com = Math.sqrt(one_es);
        if (Math.abs(this.lat0) > EPSLN) {
          sinph0 = Math.sin(this.lat0);
          cosph0 = Math.cos(this.lat0);
          con = 1 - this.es * sinph0 * sinph0;
          this.B = cosph0 * cosph0;
          this.B = Math.sqrt(1 + this.es * this.B * this.B / one_es);
          this.A = this.B * this.k0 * com / con;
          D = this.B * com / (cosph0 * Math.sqrt(con));
          F = D * D - 1;
          if (F <= 0) {
            F = 0;
          } else {
            F = Math.sqrt(F);
            if (this.lat0 < 0) {
              F = -F;
            }
          }
          this.E = F += D;
          this.E *= Math.pow(tsfnz(this.e, this.lat0, sinph0), this.B);
        } else {
          this.B = 1 / com;
          this.A = this.k0;
          this.E = D = F = 1;
        }
        if (alp || gam) {
          if (alp) {
            gamma0 = Math.asin(Math.sin(alpha_c) / D);
            if (!gam) {
              gamma = alpha_c;
            }
          } else {
            gamma0 = gamma;
            alpha_c = Math.asin(D * Math.sin(gamma0));
          }
          this.lam0 = lamc - Math.asin(0.5 * (F - 1 / F) * Math.tan(gamma0)) / this.B;
        } else {
          H = Math.pow(tsfnz(this.e, phi1, Math.sin(phi1)), this.B);
          L = Math.pow(tsfnz(this.e, phi2, Math.sin(phi2)), this.B);
          F = this.E / H;
          p2 = (L - H) / (L + H);
          J = this.E * this.E;
          J = (J - L * H) / (J + L * H);
          con = lam1 - lam2;
          if (con < -Math.PI) {
            lam2 -= TWO_PI;
          } else if (con > Math.PI) {
            lam2 += TWO_PI;
          }
          this.lam0 = adjust_lon(0.5 * (lam1 + lam2) - Math.atan(J * Math.tan(0.5 * this.B * (lam1 - lam2)) / p2) / this.B, this.over);
          gamma0 = Math.atan(2 * Math.sin(this.B * adjust_lon(lam1 - this.lam0, this.over)) / (F - 1 / F));
          gamma = alpha_c = Math.asin(D * Math.sin(gamma0));
        }
        this.singam = Math.sin(gamma0);
        this.cosgam = Math.cos(gamma0);
        this.sinrot = Math.sin(gamma);
        this.cosrot = Math.cos(gamma);
        this.rB = 1 / this.B;
        this.ArB = this.A * this.rB;
        this.BrA = 1 / this.ArB;
        if (this.no_off) {
          this.u_0 = 0;
        } else {
          this.u_0 = Math.abs(this.ArB * Math.atan(Math.sqrt(D * D - 1) / Math.cos(alpha_c)));
          if (this.lat0 < 0) {
            this.u_0 = -this.u_0;
          }
        }
        F = 0.5 * gamma0;
        this.v_pole_n = this.ArB * Math.log(Math.tan(FORTPI - F));
        this.v_pole_s = this.ArB * Math.log(Math.tan(FORTPI + F));
      }
      function forward$r(p2) {
        var coords = {};
        var S, T, U2, V2, W, temp, u2, v2;
        p2.x = p2.x - this.lam0;
        if (Math.abs(Math.abs(p2.y) - HALF_PI) > EPSLN) {
          W = this.E / Math.pow(tsfnz(this.e, p2.y, Math.sin(p2.y)), this.B);
          temp = 1 / W;
          S = 0.5 * (W - temp);
          T = 0.5 * (W + temp);
          V2 = Math.sin(this.B * p2.x);
          U2 = (S * this.singam - V2 * this.cosgam) / T;
          if (Math.abs(Math.abs(U2) - 1) < EPSLN) {
            throw new Error();
          }
          v2 = 0.5 * this.ArB * Math.log((1 - U2) / (1 + U2));
          temp = Math.cos(this.B * p2.x);
          if (Math.abs(temp) < TOL) {
            u2 = this.A * p2.x;
          } else {
            u2 = this.ArB * Math.atan2(S * this.cosgam + V2 * this.singam, temp);
          }
        } else {
          v2 = p2.y > 0 ? this.v_pole_n : this.v_pole_s;
          u2 = this.ArB * p2.y;
        }
        if (this.no_rot) {
          coords.x = u2;
          coords.y = v2;
        } else {
          u2 -= this.u_0;
          coords.x = v2 * this.cosrot + u2 * this.sinrot;
          coords.y = u2 * this.cosrot - v2 * this.sinrot;
        }
        coords.x = this.a * coords.x + this.x0;
        coords.y = this.a * coords.y + this.y0;
        if (p2.z !== void 0) {
          coords.z = p2.z;
        }
        if (p2.m !== void 0) {
          coords.m = p2.m;
        }
        return coords;
      }
      function inverse$r(p2) {
        var u2, v2, Qp, Sp, Tp, Vp, Up;
        var coords = {};
        p2.x = (p2.x - this.x0) * (1 / this.a);
        p2.y = (p2.y - this.y0) * (1 / this.a);
        if (this.no_rot) {
          v2 = p2.y;
          u2 = p2.x;
        } else {
          v2 = p2.x * this.cosrot - p2.y * this.sinrot;
          u2 = p2.y * this.cosrot + p2.x * this.sinrot + this.u_0;
        }
        Qp = Math.exp(-this.BrA * v2);
        Sp = 0.5 * (Qp - 1 / Qp);
        Tp = 0.5 * (Qp + 1 / Qp);
        Vp = Math.sin(this.BrA * u2);
        Up = (Vp * this.cosgam + Sp * this.singam) / Tp;
        if (Math.abs(Math.abs(Up) - 1) < EPSLN) {
          coords.x = 0;
          coords.y = Up < 0 ? -HALF_PI : HALF_PI;
        } else {
          coords.y = this.E / Math.sqrt((1 + Up) / (1 - Up));
          coords.y = phi2z(this.e, Math.pow(coords.y, 1 / this.B));
          if (coords.y === Infinity) {
            throw new Error();
          }
          coords.x = -this.rB * Math.atan2(Sp * this.cosgam - Vp * this.singam, Math.cos(this.BrA * u2));
        }
        coords.x += this.lam0;
        if (p2.z !== void 0) {
          coords.z = p2.z;
        }
        if (p2.m !== void 0) {
          coords.m = p2.m;
        }
        return coords;
      }
      var names$s = ["Hotine_Oblique_Mercator", "Hotine Oblique Mercator", "Hotine_Oblique_Mercator_variant_A", "Hotine_Oblique_Mercator_Variant_B", "Hotine_Oblique_Mercator_Azimuth_Natural_Origin", "Hotine_Oblique_Mercator_Two_Point_Natural_Origin", "Hotine_Oblique_Mercator_Azimuth_Center", "Oblique_Mercator", "omerc"];
      var omerc = {
        init: init$s,
        forward: forward$r,
        inverse: inverse$r,
        names: names$s
      };
      function init$r() {
        if (!this.lat2) {
          this.lat2 = this.lat1;
        }
        if (!this.k0) {
          this.k0 = 1;
        }
        if (/west[\W_]*orientated/i.test(this.projName)) {
          this.x0 = -this.x0;
          if (this.axis === "enu") {
            this.axis = "wnu";
          }
        }
        if (Math.abs(this.lat1 + this.lat2) < EPSLN) {
          return;
        }
        var temp = this.b / this.a;
        this.e = Math.sqrt(1 - temp * temp);
        var sin1 = Math.sin(this.lat1);
        var cos1 = Math.cos(this.lat1);
        var ms1 = msfnz(this.e, sin1, cos1);
        var ts1 = tsfnz(this.e, this.lat1, sin1);
        var sin2 = Math.sin(this.lat2);
        var cos2 = Math.cos(this.lat2);
        var ms2 = msfnz(this.e, sin2, cos2);
        var ts2 = tsfnz(this.e, this.lat2, sin2);
        var ts0 = tsfnz(this.e, this.lat0, Math.sin(this.lat0));
        if (Math.abs(this.lat1 - this.lat2) > EPSLN) {
          this.ns = Math.log(ms1 / ms2) / Math.log(ts1 / ts2);
        } else {
          this.ns = sin1;
        }
        if (isNaN(this.ns)) {
          this.ns = sin1;
        }
        this.f0 = ms1 / (this.ns * Math.pow(ts1, this.ns));
        this.rh = Math.abs(Math.abs(this.lat0) - HALF_PI) < EPSLN ? 0 : this.a * this.f0 * Math.pow(ts0, this.ns);
        if (!this.title) {
          this.title = "Lambert Conformal Conic";
        }
      }
      function forward$q(p2) {
        var lon = p2.x;
        var lat = p2.y;
        if (Math.abs(2 * Math.abs(lat) - Math.PI) <= EPSLN) {
          lat = sign(lat) * (HALF_PI - 2 * EPSLN);
        }
        var con = Math.abs(Math.abs(lat) - HALF_PI);
        var ts, rh1;
        if (con > EPSLN) {
          ts = tsfnz(this.e, lat, Math.sin(lat));
          rh1 = this.a * this.f0 * Math.pow(ts, this.ns);
        } else {
          con = lat * this.ns;
          if (con <= 0) {
            return null;
          }
          rh1 = 0;
        }
        var theta = this.ns * adjust_lon(lon - this.long0, this.over);
        p2.x = this.k0 * (rh1 * Math.sin(theta)) + this.x0;
        p2.y = this.k0 * (this.rh - rh1 * Math.cos(theta)) + this.y0;
        return p2;
      }
      function inverse$q(p2) {
        var rh1, con, ts;
        var lat, lon;
        var x = (p2.x - this.x0) / this.k0;
        var y = this.rh - (p2.y - this.y0) / this.k0;
        if (this.ns > 0) {
          rh1 = Math.sqrt(x * x + y * y);
          con = 1;
        } else {
          rh1 = -Math.sqrt(x * x + y * y);
          con = -1;
        }
        var theta = 0;
        if (rh1 !== 0) {
          theta = Math.atan2(con * x, con * y);
        }
        if (rh1 !== 0 || this.ns > 0) {
          con = 1 / this.ns;
          ts = Math.pow(rh1 / (this.a * this.f0), con);
          lat = phi2z(this.e, ts);
          if (lat === -9999) {
            return null;
          }
        } else {
          lat = -HALF_PI;
        }
        lon = adjust_lon(theta / this.ns + this.long0, this.over);
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$r = [
        "Lambert Tangential Conformal Conic Projection",
        "Lambert_Conformal_Conic",
        "Lambert_Conformal_Conic_1SP",
        "Lambert_Conformal_Conic_2SP",
        "lcc",
        "Lambert Conic Conformal (1SP)",
        "Lambert Conic Conformal (2SP)",
        "Lambert Conic Conformal (West Orientated)",
        "Lambert_Conic_Conformal_(West_Orientated)"
      ];
      var lcc = {
        init: init$r,
        forward: forward$q,
        inverse: inverse$q,
        names: names$r
      };
      var X0 = 1089e3;
      var Y0 = 654e3;
      var C1$1 = 0.02946529277;
      var C2 = 0.02515965696;
      var C3 = 1193845912e-16;
      var C4 = -4668270147e-16;
      var C5 = 9233980362e-21;
      var C6 = 1523735715e-21;
      var C7 = 1696780024e-27;
      var C8 = 4408314235e-27;
      var C9 = -8331083518e-33;
      var C10 = -3689471323e-33;
      function modKrovakCorrection(xr, yr) {
        var xr2 = xr * xr;
        var yr2 = yr * yr;
        var xr4 = xr2 * xr2;
        var yr4 = yr2 * yr2;
        return [
          C1$1 + C3 * xr - C4 * yr - 2 * C6 * xr * yr + C5 * (xr2 - yr2) + C7 * xr * (xr2 - 3 * yr2) - C8 * yr * (3 * xr2 - yr2) + 4 * C9 * xr * yr * (xr2 - yr2) + C10 * (xr4 + yr4 - 6 * xr2 * yr2),
          C2 + C3 * yr + C4 * xr + 2 * C5 * xr * yr + C6 * (xr2 - yr2) + C8 * xr * (xr2 - 3 * yr2) + C7 * yr * (3 * xr2 - yr2) - 4 * C10 * xr * yr * (xr2 - yr2) + C9 * (xr4 + yr4 - 6 * xr2 * yr2)
        ];
      }
      function init$q() {
        var name2 = getNormalizedProjName(this.projName).toLowerCase();
        this.modified = name2 === "mod_krovak" || name2.indexOf("krovak_modified") === 0;
        this.a = 6377397155e-3;
        this.es = 0.006674372230614;
        this.e = Math.sqrt(this.es);
        if (!this.lat0) {
          this.lat0 = 0.863937979737193;
        }
        if (!this.long0) {
          this.long0 = 0.7417649320975901 - 0.308341501185665;
        }
        if (!this.k0) {
          this.k0 = 0.9999;
        }
        this.s45 = 0.785398163397448;
        this.s90 = 2 * this.s45;
        this.fi0 = this.lat0;
        this.e2 = this.es;
        this.e = Math.sqrt(this.e2);
        this.alfa = Math.sqrt(1 + this.e2 * Math.pow(Math.cos(this.fi0), 4) / (1 - this.e2));
        this.uq = 1.04216856380474;
        this.u0 = Math.asin(Math.sin(this.fi0) / this.alfa);
        this.g = Math.pow((1 + this.e * Math.sin(this.fi0)) / (1 - this.e * Math.sin(this.fi0)), this.alfa * this.e / 2);
        this.k = Math.tan(this.u0 / 2 + this.s45) / Math.pow(Math.tan(this.fi0 / 2 + this.s45), this.alfa) * this.g;
        this.k1 = this.k0;
        this.n0 = this.a * Math.sqrt(1 - this.e2) / (1 - this.e2 * Math.pow(Math.sin(this.fi0), 2));
        this.s0 = 1.37008346281555;
        this.n = Math.sin(this.s0);
        this.ro0 = this.k1 * this.n0 / Math.tan(this.s0);
        this.ad = this.s90 - this.uq;
      }
      function forward$p(p2) {
        var gfi, u2, deltav, s, d, eps, ro, dxy;
        var lon = p2.x;
        var lat = p2.y;
        var delta_lon = adjust_lon(lon - this.long0, this.over);
        gfi = Math.pow((1 + this.e * Math.sin(lat)) / (1 - this.e * Math.sin(lat)), this.alfa * this.e / 2);
        u2 = 2 * (Math.atan(this.k * Math.pow(Math.tan(lat / 2 + this.s45), this.alfa) / gfi) - this.s45);
        deltav = -delta_lon * this.alfa;
        s = Math.asin(Math.cos(this.ad) * Math.sin(u2) + Math.sin(this.ad) * Math.cos(u2) * Math.cos(deltav));
        d = Math.asin(Math.cos(u2) * Math.sin(deltav) / Math.cos(s));
        eps = this.n * d;
        ro = this.ro0 * Math.pow(Math.tan(this.s0 / 2 + this.s45), this.n) / Math.pow(Math.tan(s / 2 + this.s45), this.n);
        p2.y = ro * Math.cos(eps) / 1;
        p2.x = ro * Math.sin(eps) / 1;
        if (this.modified) {
          dxy = modKrovakCorrection(p2.y - X0, p2.x - Y0);
          p2.y -= dxy[0];
          p2.x -= dxy[1];
        }
        p2.y += this.y0;
        p2.x += this.x0;
        if (!this.czech) {
          p2.y *= -1;
          p2.x *= -1;
        }
        return p2;
      }
      function inverse$p(p2) {
        var u2, deltav, s, d, eps, ro, fi1, dxy;
        var ok;
        var tmp = p2.x;
        p2.x = p2.y;
        p2.y = tmp;
        if (!this.czech) {
          p2.y *= -1;
          p2.x *= -1;
        }
        p2.x -= this.y0;
        p2.y -= this.x0;
        if (this.modified) {
          dxy = modKrovakCorrection(p2.x - X0, p2.y - Y0);
          p2.x += dxy[0];
          p2.y += dxy[1];
        }
        ro = Math.sqrt(p2.x * p2.x + p2.y * p2.y);
        eps = Math.atan2(p2.y, p2.x);
        d = eps / Math.sin(this.s0);
        s = 2 * (Math.atan(Math.pow(this.ro0 / ro, 1 / this.n) * Math.tan(this.s0 / 2 + this.s45)) - this.s45);
        u2 = Math.asin(Math.cos(this.ad) * Math.sin(s) - Math.sin(this.ad) * Math.cos(s) * Math.cos(d));
        deltav = Math.asin(Math.cos(s) * Math.sin(d) / Math.cos(u2));
        p2.x = this.long0 - deltav / this.alfa;
        fi1 = u2;
        ok = 0;
        var iter = 0;
        do {
          p2.y = 2 * (Math.atan(Math.pow(this.k, -1 / this.alfa) * Math.pow(Math.tan(u2 / 2 + this.s45), 1 / this.alfa) * Math.pow((1 + this.e * Math.sin(fi1)) / (1 - this.e * Math.sin(fi1)), this.e / 2)) - this.s45);
          if (Math.abs(fi1 - p2.y) < 1e-10) {
            ok = 1;
          }
          fi1 = p2.y;
          iter += 1;
        } while (ok === 0 && iter < 15);
        if (iter >= 15) {
          return null;
        }
        return p2;
      }
      var names$q = ["Krovak", "Krovak Modified", "Krovak (North Orientated)", "Krovak Modified (North Orientated)", "krovak", "mod_krovak"];
      var krovak = {
        init: init$q,
        forward: forward$p,
        inverse: inverse$p,
        names: names$q
      };
      function adjust_lat(x) {
        return Math.abs(x) < HALF_PI ? x : x - sign(x) * Math.PI;
      }
      function init$p() {
        this.hyperbolic = Boolean(this.hyperbolic) || getNormalizedProjName(this.projName).toLowerCase() === "hyperbolic_cassini_soldner";
        if (!this.sphere) {
          this.en = pj_enfn(this.es);
          this.m0 = pj_mlfn(this.lat0, Math.sin(this.lat0), Math.cos(this.lat0), this.en);
        }
      }
      function e_fwd$1(lam, phi) {
        var es = this.es;
        var sinphi = Math.sin(phi);
        var cosphi = Math.cos(phi);
        var M2 = pj_mlfn(phi, sinphi, cosphi, this.en);
        var nu = 1 / Math.sqrt(1 - es * sinphi * sinphi);
        var tanphi = Math.tan(phi);
        var T = tanphi * tanphi;
        var A5 = lam * cosphi;
        var C = es * cosphi * cosphi / (1 - es);
        var A23 = A5 * A5;
        var x = nu * A5 * (1 - A23 * T * (1 / 6 + (8 - T + 8 * C) * A23 / 120));
        var y = M2 - this.m0 + nu * tanphi * A23 * (0.5 + (5 - T + 6 * C) * A23 / 24);
        if (this.hyperbolic) {
          var rho = nu * nu * nu * (1 - es);
          y -= y * y * y / (6 * rho * nu);
        }
        return [x, y];
      }
      function generic_inverse_2d(fwd, x, y, lam, phi) {
        var deriv_lam_X = 0;
        var deriv_lam_Y = 0;
        var deriv_phi_X = 0;
        var deriv_phi_Y = 0;
        for (var i2 = 0; i2 < 15; i2++) {
          var xyApprox = fwd(lam, phi);
          var deltaX = xyApprox[0] - x;
          var deltaY = xyApprox[1] - y;
          if (Math.abs(deltaX) < 1e-12 && Math.abs(deltaY) < 1e-12) {
            return [lam, phi];
          }
          if (i2 === 0 || Math.abs(deltaX) > 1e-6 || Math.abs(deltaY) > 1e-6) {
            var dLam = lam > 0 ? -1e-6 : 1e-6;
            var xy2 = fwd(lam + dLam, phi);
            var deriv_X_lam = (xy2[0] - xyApprox[0]) / dLam;
            var deriv_Y_lam = (xy2[1] - xyApprox[1]) / dLam;
            var dPhi = phi > 0 ? -1e-6 : 1e-6;
            xy2 = fwd(lam, phi + dPhi);
            var deriv_X_phi = (xy2[0] - xyApprox[0]) / dPhi;
            var deriv_Y_phi = (xy2[1] - xyApprox[1]) / dPhi;
            var det = deriv_X_lam * deriv_Y_phi - deriv_X_phi * deriv_Y_lam;
            if (det !== 0) {
              deriv_lam_X = deriv_Y_phi / det;
              deriv_lam_Y = -deriv_X_phi / det;
              deriv_phi_X = -deriv_Y_lam / det;
              deriv_phi_Y = deriv_X_lam / det;
            }
          }
          lam -= Math.max(Math.min(deltaX * deriv_lam_X + deltaY * deriv_lam_Y, 0.3), -0.3);
          lam = Math.max(Math.min(lam, Math.PI), -Math.PI);
          phi -= Math.max(Math.min(deltaX * deriv_phi_X + deltaY * deriv_phi_Y, 0.3), -0.3);
          phi = Math.max(Math.min(phi, HALF_PI), -HALF_PI);
        }
        return null;
      }
      function forward$o(p2) {
        var x, y;
        var lam = p2.x;
        var phi = p2.y;
        lam = adjust_lon(lam - this.long0, this.over);
        if (this.sphere) {
          x = this.a * Math.asin(Math.cos(phi) * Math.sin(lam));
          y = this.a * (Math.atan2(Math.tan(phi), Math.cos(lam)) - this.lat0);
        } else {
          var xy = e_fwd$1.call(this, lam, phi);
          x = this.a * xy[0];
          y = this.a * xy[1];
        }
        p2.x = x + this.x0;
        p2.y = y + this.y0;
        return p2;
      }
      function inverse$o(p2) {
        p2.x -= this.x0;
        p2.y -= this.y0;
        var x = p2.x / this.a;
        var y = p2.y / this.a;
        var phi, lam;
        if (this.sphere) {
          var dd = y + this.lat0;
          phi = Math.asin(Math.sin(dd) * Math.cos(x));
          lam = Math.atan2(Math.tan(x), Math.cos(dd));
        } else {
          var es = this.es;
          var phi1 = pj_inv_mlfn(this.m0 + y, es, this.en);
          if (Math.abs(Math.abs(phi1) - HALF_PI) <= EPSLN) {
            p2.x = this.long0;
            p2.y = HALF_PI;
            if (y < 0) {
              p2.y *= -1;
            }
            return p2;
          }
          var tanphi1 = Math.tan(phi1);
          var T1 = tanphi1 * tanphi1;
          var sinphi1 = Math.sin(phi1);
          var nu1 = 1 / Math.sqrt(1 - es * sinphi1 * sinphi1);
          var rho1 = nu1 * nu1 * nu1 * (1 - es);
          var D = x / nu1;
          var D2 = D * D;
          phi = phi1 - nu1 * tanphi1 / rho1 * D2 * (0.5 - (1 + 3 * T1) * D2 / 24);
          lam = D * (1 - T1 * D2 * (1 / 3 - (1 + 3 * T1) * D2 / 15)) / Math.cos(phi1);
          var lp = generic_inverse_2d(e_fwd$1.bind(this), x, y, lam, phi);
          if (!lp) {
            return null;
          }
          lam = lp[0];
          phi = lp[1];
        }
        p2.x = adjust_lon(lam + this.long0, this.over);
        p2.y = this.sphere ? adjust_lat(phi) : phi;
        return p2;
      }
      var names$p = ["Cassini", "Cassini_Soldner", "Hyperbolic_Cassini_Soldner", "cass"];
      var cass = {
        init: init$p,
        forward: forward$o,
        inverse: inverse$o,
        names: names$p
      };
      function qsfnz(eccent, sinphi) {
        var con;
        if (eccent > 1e-7) {
          con = eccent * sinphi;
          return (1 - eccent * eccent) * (sinphi / (1 - con * con) - 0.5 / eccent * Math.log((1 - con) / (1 + con)));
        } else {
          return 2 * sinphi;
        }
      }
      var P00 = 0.3333333333333333;
      var P01 = 0.17222222222222222;
      var P02 = 0.10257936507936508;
      var P10 = 0.06388888888888888;
      var P11 = 0.0664021164021164;
      var P20 = 0.016415012942191543;
      function authset(es) {
        var t;
        var APA = [];
        APA[0] = es * P00;
        t = es * es;
        APA[0] += t * P01;
        APA[1] = t * P10;
        t *= es;
        APA[0] += t * P02;
        APA[1] += t * P11;
        APA[2] = t * P20;
        return APA;
      }
      function authlat(beta, APA) {
        var t = beta + beta;
        return beta + APA[0] * Math.sin(t) + APA[1] * Math.sin(t + t) + APA[2] * Math.sin(t + t + t);
      }
      var S_POLE$1 = 1;
      var N_POLE$1 = 2;
      var EQUIT$1 = 3;
      var OBLIQ$1 = 4;
      function init$o() {
        var t = Math.abs(this.lat0);
        if (Math.abs(t - HALF_PI) < EPSLN) {
          this.mode = this.lat0 < 0 ? S_POLE$1 : N_POLE$1;
        } else if (Math.abs(t) < EPSLN) {
          this.mode = EQUIT$1;
        } else {
          this.mode = OBLIQ$1;
        }
        if (this.es > 0) {
          var sinphi;
          this.qp = qsfnz(this.e, 1);
          this.mmf = 0.5 / (1 - this.es);
          this.apa = authset(this.es);
          switch (this.mode) {
            case N_POLE$1:
              this.dd = 1;
              break;
            case S_POLE$1:
              this.dd = 1;
              break;
            case EQUIT$1:
              this.rq = Math.sqrt(0.5 * this.qp);
              this.dd = 1 / this.rq;
              this.xmf = 1;
              this.ymf = 0.5 * this.qp;
              break;
            case OBLIQ$1:
              this.rq = Math.sqrt(0.5 * this.qp);
              sinphi = Math.sin(this.lat0);
              this.sinb1 = qsfnz(this.e, sinphi) / this.qp;
              this.cosb1 = Math.sqrt(1 - this.sinb1 * this.sinb1);
              this.dd = Math.cos(this.lat0) / (Math.sqrt(1 - this.es * sinphi * sinphi) * this.rq * this.cosb1);
              this.ymf = (this.xmf = this.rq) / this.dd;
              this.xmf *= this.dd;
              break;
          }
        } else {
          if (this.mode === OBLIQ$1) {
            this.sinph0 = Math.sin(this.lat0);
            this.cosph0 = Math.cos(this.lat0);
          }
        }
      }
      function forward$n(p2) {
        var x, y, coslam, sinlam, sinphi, q, sinb, cosb, b, cosphi;
        var lam = p2.x;
        var phi = p2.y;
        lam = adjust_lon(lam - this.long0, this.over);
        if (this.sphere) {
          sinphi = Math.sin(phi);
          cosphi = Math.cos(phi);
          coslam = Math.cos(lam);
          if (this.mode === this.OBLIQ || this.mode === this.EQUIT) {
            y = this.mode === this.EQUIT ? 1 + cosphi * coslam : 1 + this.sinph0 * sinphi + this.cosph0 * cosphi * coslam;
            if (y <= EPSLN) {
              return null;
            }
            y = Math.sqrt(2 / y);
            x = y * cosphi * Math.sin(lam);
            y *= this.mode === this.EQUIT ? sinphi : this.cosph0 * sinphi - this.sinph0 * cosphi * coslam;
          } else if (this.mode === this.N_POLE || this.mode === this.S_POLE) {
            if (this.mode === this.N_POLE) {
              coslam = -coslam;
            }
            if (Math.abs(phi + this.lat0) < EPSLN) {
              return null;
            }
            y = FORTPI - phi * 0.5;
            y = 2 * (this.mode === this.S_POLE ? Math.cos(y) : Math.sin(y));
            x = y * Math.sin(lam);
            y *= coslam;
          }
        } else {
          sinb = 0;
          cosb = 0;
          b = 0;
          coslam = Math.cos(lam);
          sinlam = Math.sin(lam);
          sinphi = Math.sin(phi);
          q = qsfnz(this.e, sinphi);
          if (this.mode === this.OBLIQ || this.mode === this.EQUIT) {
            sinb = q / this.qp;
            cosb = Math.sqrt(1 - sinb * sinb);
          }
          switch (this.mode) {
            case this.OBLIQ:
              b = 1 + this.sinb1 * sinb + this.cosb1 * cosb * coslam;
              break;
            case this.EQUIT:
              b = 1 + cosb * coslam;
              break;
            case this.N_POLE:
              b = HALF_PI + phi;
              q = this.qp - q;
              break;
            case this.S_POLE:
              b = phi - HALF_PI;
              q = this.qp + q;
              break;
          }
          if (Math.abs(b) < EPSLN) {
            return null;
          }
          switch (this.mode) {
            case this.OBLIQ:
            case this.EQUIT:
              b = Math.sqrt(2 / b);
              if (this.mode === this.OBLIQ) {
                y = this.ymf * b * (this.cosb1 * sinb - this.sinb1 * cosb * coslam);
              } else {
                y = (b = Math.sqrt(2 / (1 + cosb * coslam))) * sinb * this.ymf;
              }
              x = this.xmf * b * cosb * sinlam;
              break;
            case this.N_POLE:
            case this.S_POLE:
              if (q >= 0) {
                x = (b = Math.sqrt(q)) * sinlam;
                y = coslam * (this.mode === this.S_POLE ? b : -b);
              } else {
                x = y = 0;
              }
              break;
          }
        }
        p2.x = this.a * x + this.x0;
        p2.y = this.a * y + this.y0;
        return p2;
      }
      function inverse$n(p2) {
        p2.x -= this.x0;
        p2.y -= this.y0;
        var x = p2.x / this.a;
        var y = p2.y / this.a;
        var lam, phi, cCe, sCe, q, rho, ab;
        if (this.sphere) {
          var cosz = 0, rh, sinz = 0;
          rh = Math.sqrt(x * x + y * y);
          phi = rh * 0.5;
          if (phi > 1) {
            return null;
          }
          phi = 2 * Math.asin(phi);
          if (this.mode === this.OBLIQ || this.mode === this.EQUIT) {
            sinz = Math.sin(phi);
            cosz = Math.cos(phi);
          }
          switch (this.mode) {
            case this.EQUIT:
              phi = Math.abs(rh) <= EPSLN ? 0 : Math.asin(y * sinz / rh);
              x *= sinz;
              y = cosz * rh;
              break;
            case this.OBLIQ:
              phi = Math.abs(rh) <= EPSLN ? this.lat0 : Math.asin(cosz * this.sinph0 + y * sinz * this.cosph0 / rh);
              x *= sinz * this.cosph0;
              y = (cosz - Math.sin(phi) * this.sinph0) * rh;
              break;
            case this.N_POLE:
              y = -y;
              phi = HALF_PI - phi;
              break;
            case this.S_POLE:
              phi -= HALF_PI;
              break;
          }
          lam = y === 0 && (this.mode === this.EQUIT || this.mode === this.OBLIQ) ? 0 : Math.atan2(x, y);
        } else {
          ab = 0;
          if (this.mode === this.OBLIQ || this.mode === this.EQUIT) {
            x /= this.dd;
            y *= this.dd;
            rho = Math.sqrt(x * x + y * y);
            if (rho < EPSLN) {
              p2.x = this.long0;
              p2.y = this.lat0;
              return p2;
            }
            sCe = 2 * Math.asin(0.5 * rho / this.rq);
            cCe = Math.cos(sCe);
            x *= sCe = Math.sin(sCe);
            if (this.mode === this.OBLIQ) {
              ab = cCe * this.sinb1 + y * sCe * this.cosb1 / rho;
              q = this.qp * ab;
              y = rho * this.cosb1 * cCe - y * this.sinb1 * sCe;
            } else {
              ab = y * sCe / rho;
              q = this.qp * ab;
              y = rho * cCe;
            }
          } else if (this.mode === this.N_POLE || this.mode === this.S_POLE) {
            if (this.mode === this.N_POLE) {
              y = -y;
            }
            q = x * x + y * y;
            if (!q) {
              p2.x = this.long0;
              p2.y = this.lat0;
              return p2;
            }
            ab = 1 - q / this.qp;
            if (this.mode === this.S_POLE) {
              ab = -ab;
            }
          }
          lam = Math.atan2(x, y);
          phi = authlat(Math.asin(ab), this.apa);
        }
        p2.x = adjust_lon(this.long0 + lam, this.over);
        p2.y = phi;
        return p2;
      }
      var names$o = ["Lambert Azimuthal Equal Area", "Lambert_Azimuthal_Equal_Area", "laea"];
      var laea = {
        init: init$o,
        forward: forward$n,
        inverse: inverse$n,
        names: names$o,
        S_POLE: S_POLE$1,
        N_POLE: N_POLE$1,
        EQUIT: EQUIT$1,
        OBLIQ: OBLIQ$1
      };
      function asinz(x) {
        if (Math.abs(x) > 1) {
          x = x > 1 ? 1 : -1;
        }
        return Math.asin(x);
      }
      function init$n() {
        if (Math.abs(this.lat1 + this.lat2) < EPSLN) {
          return;
        }
        this.temp = this.b / this.a;
        this.es = 1 - Math.pow(this.temp, 2);
        this.e3 = Math.sqrt(this.es);
        this.sin_po = Math.sin(this.lat1);
        this.cos_po = Math.cos(this.lat1);
        this.t1 = this.sin_po;
        this.con = this.sin_po;
        this.ms1 = msfnz(this.e3, this.sin_po, this.cos_po);
        this.qs1 = qsfnz(this.e3, this.sin_po);
        this.sin_po = Math.sin(this.lat2);
        this.cos_po = Math.cos(this.lat2);
        this.t2 = this.sin_po;
        this.ms2 = msfnz(this.e3, this.sin_po, this.cos_po);
        this.qs2 = qsfnz(this.e3, this.sin_po);
        this.sin_po = Math.sin(this.lat0);
        this.cos_po = Math.cos(this.lat0);
        this.t3 = this.sin_po;
        this.qs0 = qsfnz(this.e3, this.sin_po);
        if (Math.abs(this.lat1 - this.lat2) > EPSLN) {
          this.ns0 = (this.ms1 * this.ms1 - this.ms2 * this.ms2) / (this.qs2 - this.qs1);
        } else {
          this.ns0 = this.con;
        }
        this.c = this.ms1 * this.ms1 + this.ns0 * this.qs1;
        this.rh = this.a * Math.sqrt(this.c - this.ns0 * this.qs0) / this.ns0;
      }
      function forward$m(p2) {
        var lon = p2.x;
        var lat = p2.y;
        this.sin_phi = Math.sin(lat);
        this.cos_phi = Math.cos(lat);
        var qs = qsfnz(this.e3, this.sin_phi);
        var rh1 = this.a * Math.sqrt(this.c - this.ns0 * qs) / this.ns0;
        var theta = this.ns0 * adjust_lon(lon - this.long0, this.over);
        var x = rh1 * Math.sin(theta) + this.x0;
        var y = this.rh - rh1 * Math.cos(theta) + this.y0;
        p2.x = x;
        p2.y = y;
        return p2;
      }
      function inverse$m(p2) {
        var rh1, qs, con, theta, lon, lat;
        p2.x -= this.x0;
        p2.y = this.rh - p2.y + this.y0;
        if (this.ns0 >= 0) {
          rh1 = Math.sqrt(p2.x * p2.x + p2.y * p2.y);
          con = 1;
        } else {
          rh1 = -Math.sqrt(p2.x * p2.x + p2.y * p2.y);
          con = -1;
        }
        theta = 0;
        if (rh1 !== 0) {
          theta = Math.atan2(con * p2.x, con * p2.y);
        }
        con = rh1 * this.ns0 / this.a;
        if (this.sphere) {
          lat = Math.asin((this.c - con * con) / (2 * this.ns0));
        } else {
          qs = (this.c - con * con) / this.ns0;
          lat = this.phi1z(this.e3, qs);
        }
        lon = adjust_lon(theta / this.ns0 + this.long0, this.over);
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      function phi1z(eccent, qs) {
        var sinphi, cosphi, con, com, dphi;
        var phi = asinz(0.5 * qs);
        if (eccent < EPSLN) {
          return phi;
        }
        var eccnts = eccent * eccent;
        for (var i2 = 1; i2 <= 25; i2++) {
          sinphi = Math.sin(phi);
          cosphi = Math.cos(phi);
          con = eccent * sinphi;
          com = 1 - con * con;
          dphi = 0.5 * com * com / cosphi * (qs / (1 - eccnts) - sinphi / com + 0.5 / eccent * Math.log((1 - con) / (1 + con)));
          phi = phi + dphi;
          if (Math.abs(dphi) <= 1e-7) {
            return phi;
          }
        }
        return null;
      }
      var names$n = ["Albers_Conic_Equal_Area", "Albers_Equal_Area", "Albers", "aea"];
      var aea = {
        init: init$n,
        forward: forward$m,
        inverse: inverse$m,
        names: names$n,
        phi1z
      };
      function init$m() {
        this.sin_p14 = Math.sin(this.lat0);
        this.cos_p14 = Math.cos(this.lat0);
        this.infinity_dist = 1e3 * this.a;
        this.rc = 1;
      }
      function forward$l(p2) {
        var sinphi, cosphi;
        var dlon;
        var coslon;
        var ksp;
        var g;
        var x, y;
        var lon = p2.x;
        var lat = p2.y;
        dlon = adjust_lon(lon - this.long0, this.over);
        sinphi = Math.sin(lat);
        cosphi = Math.cos(lat);
        coslon = Math.cos(dlon);
        g = this.sin_p14 * sinphi + this.cos_p14 * cosphi * coslon;
        ksp = 1;
        if (g > 0 || Math.abs(g) <= EPSLN) {
          x = this.x0 + this.a * ksp * cosphi * Math.sin(dlon) / g;
          y = this.y0 + this.a * ksp * (this.cos_p14 * sinphi - this.sin_p14 * cosphi * coslon) / g;
        } else {
          x = this.x0 + this.infinity_dist * cosphi * Math.sin(dlon);
          y = this.y0 + this.infinity_dist * (this.cos_p14 * sinphi - this.sin_p14 * cosphi * coslon);
        }
        p2.x = x;
        p2.y = y;
        return p2;
      }
      function inverse$l(p2) {
        var rh;
        var sinc, cosc;
        var c2;
        var lon, lat;
        p2.x = (p2.x - this.x0) / this.a;
        p2.y = (p2.y - this.y0) / this.a;
        p2.x /= this.k0;
        p2.y /= this.k0;
        if (rh = Math.sqrt(p2.x * p2.x + p2.y * p2.y)) {
          c2 = Math.atan2(rh, this.rc);
          sinc = Math.sin(c2);
          cosc = Math.cos(c2);
          lat = asinz(cosc * this.sin_p14 + p2.y * sinc * this.cos_p14 / rh);
          lon = Math.atan2(p2.x * sinc, rh * this.cos_p14 * cosc - p2.y * this.sin_p14 * sinc);
          lon = adjust_lon(this.long0 + lon, this.over);
        } else {
          lat = this.phic0;
          lon = 0;
        }
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$m = ["gnom"];
      var gnom = {
        init: init$m,
        forward: forward$l,
        inverse: inverse$l,
        names: names$m
      };
      function iqsfnz(eccent, q) {
        var temp = 1 - (1 - eccent * eccent) / (2 * eccent) * Math.log((1 - eccent) / (1 + eccent));
        if (Math.abs(Math.abs(q) - temp) < 1e-6) {
          if (q < 0) {
            return -1 * HALF_PI;
          } else {
            return HALF_PI;
          }
        }
        var phi = Math.asin(0.5 * q);
        var dphi;
        var sin_phi;
        var cos_phi;
        var con;
        for (var i2 = 0; i2 < 30; i2++) {
          sin_phi = Math.sin(phi);
          cos_phi = Math.cos(phi);
          con = eccent * sin_phi;
          dphi = Math.pow(1 - con * con, 2) / (2 * cos_phi) * (q / (1 - eccent * eccent) - sin_phi / (1 - con * con) + 0.5 / eccent * Math.log((1 - con) / (1 + con)));
          phi += dphi;
          if (Math.abs(dphi) <= 1e-10) {
            return phi;
          }
        }
        return NaN;
      }
      function init$l() {
        if (!this.sphere) {
          this.k0 = msfnz(this.e, Math.sin(this.lat_ts), Math.cos(this.lat_ts));
        }
      }
      function forward$k(p2) {
        var lon = p2.x;
        var lat = p2.y;
        var x, y;
        var dlon = adjust_lon(lon - this.long0, this.over);
        if (this.sphere) {
          x = this.x0 + this.a * dlon * Math.cos(this.lat_ts);
          y = this.y0 + this.a * Math.sin(lat) / Math.cos(this.lat_ts);
        } else {
          var qs = qsfnz(this.e, Math.sin(lat));
          x = this.x0 + this.a * this.k0 * dlon;
          y = this.y0 + this.a * qs * 0.5 / this.k0;
        }
        p2.x = x;
        p2.y = y;
        return p2;
      }
      function inverse$k(p2) {
        p2.x -= this.x0;
        p2.y -= this.y0;
        var lon, lat;
        if (this.sphere) {
          lon = adjust_lon(this.long0 + p2.x / this.a / Math.cos(this.lat_ts), this.over);
          lat = Math.asin(p2.y / this.a * Math.cos(this.lat_ts));
        } else {
          lat = iqsfnz(this.e, 2 * p2.y * this.k0 / this.a);
          lon = adjust_lon(this.long0 + p2.x / (this.a * this.k0), this.over);
        }
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$l = ["cea"];
      var cea = {
        init: init$l,
        forward: forward$k,
        inverse: inverse$k,
        names: names$l
      };
      function init$k() {
        if (!this.lat0) {
          throw new Error("Invalid value for lat_0: lat_0 should be different from 0");
        }
        if (!this.k0) {
          this.k0 = 1;
        }
        var az = this.alpha !== void 0 ? this.alpha : (parseFloat(this.azi) || 0) * D2R$1;
        var sinp = Math.sin(this.lat0);
        var t = 1 - this.es * sinp * sinp;
        var N = 1 / Math.sqrt(t);
        var R = (1 - this.es) * N / t;
        this.kRg = this.k0 * Math.sqrt(N * R);
        this.p0s = Math.atan(Math.sqrt(R / N) * Math.tan(this.lat0));
        this.A = sinp / Math.sin(this.p0s);
        t = this.e * sinp;
        this.C = 0.5 * this.e * this.A * Math.log((1 + t) / (1 - t)) - this.A * Math.log(Math.tan(FORTPI + 0.5 * this.lat0)) + Math.log(Math.tan(FORTPI + 0.5 * this.p0s));
        t = az + az;
        this.Cb = 1 / (12 * this.kRg * this.kRg);
        this.Ca = (1 - Math.cos(t)) * this.Cb;
        this.Cb *= Math.sin(t);
        this.Cc = 3 * (this.Ca * this.Ca - this.Cb * this.Cb);
        this.Cd = 6 * this.Ca * this.Cb;
      }
      function forward$j(p2) {
        var lam = adjust_lon(p2.x - this.long0, this.over);
        var phi = p2.y;
        var V1 = this.A * Math.log(Math.tan(FORTPI + 0.5 * phi));
        var t = this.e * Math.sin(phi);
        var V2 = 0.5 * this.e * this.A * Math.log((1 + t) / (1 - t));
        var ps = 2 * (Math.atan(Math.exp(V1 - V2 + this.C)) - FORTPI);
        var I1 = ps - this.p0s;
        var cosps = Math.cos(ps);
        var cosps2 = cosps * cosps;
        var sinps = Math.sin(ps);
        var sinps2 = sinps * sinps;
        var I4 = this.A * cosps;
        var I2 = 0.5 * this.A * I4 * sinps;
        var I3 = I2 * this.A * this.A * (5 * cosps2 - sinps2) / 12;
        var I6 = I4 * this.A * this.A;
        var I5 = I6 * (cosps2 - sinps2) / 6;
        I6 *= this.A * this.A * (5 * cosps2 * cosps2 + sinps2 * (sinps2 - 18 * cosps2)) / 120;
        t = lam * lam;
        var x = this.kRg * lam * (I4 + t * (I5 + t * I6));
        var y = this.kRg * (I1 + t * (I2 + t * I3));
        var x2 = x * x;
        var y2 = y * y;
        V1 = 3 * x * y2 - x * x2;
        V2 = y * y2 - 3 * x2 * y;
        x += this.Ca * V1 + this.Cb * V2;
        y += this.Ca * V2 - this.Cb * V1;
        p2.x = this.a * x + this.x0;
        p2.y = this.a * y + this.y0;
        return p2;
      }
      function inverse$j(p2) {
        var x = (p2.x - this.x0) / this.a;
        var y = (p2.y - this.y0) / this.a;
        var x2 = x * x;
        var y2 = y * y;
        var V1 = 3 * x * y2 - x * x2;
        var V2 = y * y2 - 3 * x2 * y;
        var V3 = x * (5 * y2 * y2 + x2 * (-10 * y2 + x2));
        var V4 = y * (5 * x2 * x2 + y2 * (-10 * x2 + y2));
        x += -this.Ca * V1 - this.Cb * V2 + this.Cc * V3 + this.Cd * V4;
        y += this.Cb * V1 - this.Ca * V2 - this.Cd * V3 + this.Cc * V4;
        var ps = this.p0s + y / this.kRg;
        var pe = ps + this.lat0 - this.p0s;
        var t, tpe;
        for (var i2 = 20; i2; --i2) {
          V1 = this.A * Math.log(Math.tan(FORTPI + 0.5 * pe));
          tpe = this.e * Math.sin(pe);
          V2 = 0.5 * this.e * this.A * Math.log((1 + tpe) / (1 - tpe));
          t = ps - 2 * (Math.atan(Math.exp(V1 - V2 + this.C)) - FORTPI);
          pe += t;
          if (Math.abs(t) < EPSLN) {
            break;
          }
        }
        t = this.e * Math.sin(pe);
        t = 1 - t * t;
        var Re = (1 - this.es) / (t * Math.sqrt(t));
        t = Math.tan(ps);
        var t2 = t * t;
        var s = this.kRg * this.kRg;
        var d = Re * this.k0 * this.kRg;
        var I7 = t / (2 * d);
        var I8 = t * (5 + 3 * t2) / (24 * d * s);
        d = Math.cos(ps) * this.kRg * this.A;
        var I9 = 1 / d;
        d *= s;
        var I10 = (1 + 2 * t2) / (6 * d);
        var I11 = (5 + t2 * (28 + 24 * t2)) / (120 * d * s);
        x2 = x * x;
        p2.x = adjust_lon(x * (I9 + x2 * (-I10 + x2 * I11)) + this.long0, this.over);
        p2.y = pe + x2 * (-I7 + I8 * x2);
        return p2;
      }
      var names$k = ["Laborde_Oblique_Mercator", "labrd"];
      var labrd = {
        init: init$k,
        forward: forward$j,
        inverse: inverse$j,
        names: names$k
      };
      function init$j() {
        this.lat_ts = this.lat_ts || 0;
        this.title = this.title || "Equidistant Cylindrical (Plate Carre)";
        this.rc = Math.cos(this.lat_ts);
        if (this.es) {
          var sinphi1 = Math.sin(this.lat_ts);
          var nu1 = 1 / Math.sqrt(1 - this.es * sinphi1 * sinphi1);
          this.rc *= nu1;
          this.en = pj_enfn(this.es);
          this.ml0 = pj_mlfn(this.lat0, Math.sin(this.lat0), Math.cos(this.lat0), this.en);
        }
      }
      function forward$i(p2) {
        var lon = p2.x;
        var lat = p2.y;
        var dlon = adjust_lon(lon - this.long0, this.over);
        p2.x = this.x0 + this.a * dlon * this.rc;
        if (this.es) {
          p2.y = this.y0 + this.a * (pj_mlfn(lat, Math.sin(lat), Math.cos(lat), this.en) - this.ml0);
        } else {
          p2.y = this.y0 + this.a * (lat - this.lat0);
        }
        return p2;
      }
      function inverse$i(p2) {
        var x = p2.x;
        var y = p2.y;
        p2.x = adjust_lon(this.long0 + (x - this.x0) / (this.a * this.rc), this.over);
        if (this.es) {
          p2.y = pj_inv_mlfn((y - this.y0) / this.a + this.ml0, this.es, this.en);
        } else {
          p2.y = this.lat0 + (y - this.y0) / this.a;
        }
        return p2;
      }
      var names$j = ["Equirectangular", "Equidistant_Cylindrical", "Equidistant_Cylindrical_Spherical", "Equidistant_Cylindrical_Ellipsoidal", "Plate_Carree", "eqc"];
      var eqc = {
        init: init$j,
        forward: forward$i,
        inverse: inverse$i,
        names: names$j
      };
      function e0fn(x) {
        return 1 - 0.25 * x * (1 + x / 16 * (3 + 1.25 * x));
      }
      function e1fn(x) {
        return 0.375 * x * (1 + 0.25 * x * (1 + 0.46875 * x));
      }
      function e2fn(x) {
        return 0.05859375 * x * x * (1 + 0.75 * x);
      }
      function e3fn(x) {
        return x * x * x * (35 / 3072);
      }
      function mlfn(e0, e1, e2, e3, phi) {
        return e0 * phi - e1 * Math.sin(2 * phi) + e2 * Math.sin(4 * phi) - e3 * Math.sin(6 * phi);
      }
      function gN(a, e, sinphi) {
        var temp = e * sinphi;
        return a / Math.sqrt(1 - temp * temp);
      }
      var MAX_ITER$1 = 20;
      function init$i() {
        this.temp = this.b / this.a;
        this.es = 1 - Math.pow(this.temp, 2);
        this.e = Math.sqrt(this.es);
        this.e0 = e0fn(this.es);
        this.e1 = e1fn(this.es);
        this.e2 = e2fn(this.es);
        this.e3 = e3fn(this.es);
        this.ml0 = this.a * mlfn(this.e0, this.e1, this.e2, this.e3, this.lat0);
      }
      function forward$h(p2) {
        var lon = p2.x;
        var lat = p2.y;
        var x, y, el;
        var dlon = adjust_lon(lon - this.long0, this.over);
        el = dlon * Math.sin(lat);
        if (this.sphere) {
          if (Math.abs(lat) <= EPSLN) {
            x = this.a * dlon;
            y = -1 * this.a * this.lat0;
          } else {
            x = this.a * Math.sin(el) / Math.tan(lat);
            y = this.a * (adjust_lat(lat - this.lat0) + (1 - Math.cos(el)) / Math.tan(lat));
          }
        } else {
          if (Math.abs(lat) <= EPSLN) {
            x = this.a * dlon;
            y = -1 * this.ml0;
          } else {
            var nl = gN(this.a, this.e, Math.sin(lat)) / Math.tan(lat);
            x = nl * Math.sin(el);
            y = this.a * mlfn(this.e0, this.e1, this.e2, this.e3, lat) - this.ml0 + nl * (1 - Math.cos(el));
          }
        }
        p2.x = x + this.x0;
        p2.y = y + this.y0;
        return p2;
      }
      function inverse$h(p2) {
        var lon, lat, x, y, i2;
        var al, bl;
        var phi, dphi;
        x = p2.x - this.x0;
        y = p2.y - this.y0;
        if (this.sphere) {
          if (Math.abs(y + this.a * this.lat0) <= EPSLN) {
            lon = adjust_lon(x / this.a + this.long0, this.over);
            lat = 0;
          } else {
            al = this.lat0 + y / this.a;
            bl = x * x / this.a / this.a + al * al;
            phi = al;
            var tanphi;
            for (i2 = MAX_ITER$1; i2; --i2) {
              tanphi = Math.tan(phi);
              dphi = -1 * (al * (phi * tanphi + 1) - phi - 0.5 * (phi * phi + bl) * tanphi) / ((phi - al) / tanphi - 1);
              phi += dphi;
              if (Math.abs(dphi) <= EPSLN) {
                lat = phi;
                break;
              }
            }
            lon = adjust_lon(this.long0 + Math.asin(x * Math.tan(phi) / this.a) / Math.sin(lat), this.over);
          }
        } else {
          if (Math.abs(y + this.ml0) <= EPSLN) {
            lat = 0;
            lon = adjust_lon(this.long0 + x / this.a, this.over);
          } else {
            al = (this.ml0 + y) / this.a;
            bl = x * x / this.a / this.a + al * al;
            phi = al;
            var cl, mln, mlnp, ma;
            var con;
            for (i2 = MAX_ITER$1; i2; --i2) {
              con = this.e * Math.sin(phi);
              cl = Math.sqrt(1 - con * con) * Math.tan(phi);
              mln = this.a * mlfn(this.e0, this.e1, this.e2, this.e3, phi);
              mlnp = this.e0 - 2 * this.e1 * Math.cos(2 * phi) + 4 * this.e2 * Math.cos(4 * phi) - 6 * this.e3 * Math.cos(6 * phi);
              ma = mln / this.a;
              dphi = (al * (cl * ma + 1) - ma - 0.5 * cl * (ma * ma + bl)) / (this.es * Math.sin(2 * phi) * (ma * ma + bl - 2 * al * ma) / (4 * cl) + (al - ma) * (cl * mlnp - 2 / Math.sin(2 * phi)) - mlnp);
              phi -= dphi;
              if (Math.abs(dphi) <= EPSLN) {
                lat = phi;
                break;
              }
            }
            cl = Math.sqrt(1 - this.es * Math.pow(Math.sin(lat), 2)) * Math.tan(lat);
            lon = adjust_lon(this.long0 + Math.asin(x * cl / this.a) / Math.sin(lat), this.over);
          }
        }
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$i = ["Polyconic", "American_Polyconic", "poly"];
      var poly = {
        init: init$i,
        forward: forward$h,
        inverse: inverse$h,
        names: names$i
      };
      var iterations = 1;
      function init$h() {
        this.A = [];
        this.A[1] = 0.6399175073;
        this.A[2] = -0.1358797613;
        this.A[3] = 0.063294409;
        this.A[4] = -0.02526853;
        this.A[5] = 0.0117879;
        this.A[6] = -55161e-7;
        this.A[7] = 26906e-7;
        this.A[8] = -1333e-6;
        this.A[9] = 67e-5;
        this.A[10] = -34e-5;
        this.B_re = [];
        this.B_im = [];
        this.B_re[1] = 0.7557853228;
        this.B_im[1] = 0;
        this.B_re[2] = 0.249204646;
        this.B_im[2] = 3371507e-9;
        this.B_re[3] = -1541739e-9;
        this.B_im[3] = 0.04105856;
        this.B_re[4] = -0.10162907;
        this.B_im[4] = 0.01727609;
        this.B_re[5] = -0.26623489;
        this.B_im[5] = -0.36249218;
        this.B_re[6] = -0.6870983;
        this.B_im[6] = -1.1651967;
        this.C_re = [];
        this.C_im = [];
        this.C_re[1] = 1.3231270439;
        this.C_im[1] = 0;
        this.C_re[2] = -0.577245789;
        this.C_im[2] = -7809598e-9;
        this.C_re[3] = 0.508307513;
        this.C_im[3] = -0.112208952;
        this.C_re[4] = -0.15094762;
        this.C_im[4] = 0.18200602;
        this.C_re[5] = 1.01418179;
        this.C_im[5] = 1.64497696;
        this.C_re[6] = 1.9660549;
        this.C_im[6] = 2.5127645;
        this.D = [];
        this.D[1] = 1.5627014243;
        this.D[2] = 0.5185406398;
        this.D[3] = -0.03333098;
        this.D[4] = -0.1052906;
        this.D[5] = -0.0368594;
        this.D[6] = 7317e-6;
        this.D[7] = 0.0122;
        this.D[8] = 394e-5;
        this.D[9] = -13e-4;
      }
      function forward$g(p2) {
        var n;
        var lon = p2.x;
        var lat = p2.y;
        var delta_lat = lat - this.lat0;
        var delta_lon = lon - this.long0;
        var d_phi = delta_lat / SEC_TO_RAD * 1e-5;
        var d_lambda = delta_lon;
        var d_phi_n = 1;
        var d_psi = 0;
        for (n = 1; n <= 10; n++) {
          d_phi_n = d_phi_n * d_phi;
          d_psi = d_psi + this.A[n] * d_phi_n;
        }
        var th_re = d_psi;
        var th_im = d_lambda;
        var th_n_re = 1;
        var th_n_im = 0;
        var th_n_re1;
        var th_n_im1;
        var z_re = 0;
        var z_im = 0;
        for (n = 1; n <= 6; n++) {
          th_n_re1 = th_n_re * th_re - th_n_im * th_im;
          th_n_im1 = th_n_im * th_re + th_n_re * th_im;
          th_n_re = th_n_re1;
          th_n_im = th_n_im1;
          z_re = z_re + this.B_re[n] * th_n_re - this.B_im[n] * th_n_im;
          z_im = z_im + this.B_im[n] * th_n_re + this.B_re[n] * th_n_im;
        }
        p2.x = z_im * this.a + this.x0;
        p2.y = z_re * this.a + this.y0;
        return p2;
      }
      function inverse$g(p2) {
        var n;
        var x = p2.x;
        var y = p2.y;
        var delta_x = x - this.x0;
        var delta_y = y - this.y0;
        var z_re = delta_y / this.a;
        var z_im = delta_x / this.a;
        var z_n_re = 1;
        var z_n_im = 0;
        var z_n_re1;
        var z_n_im1;
        var th_re = 0;
        var th_im = 0;
        for (n = 1; n <= 6; n++) {
          z_n_re1 = z_n_re * z_re - z_n_im * z_im;
          z_n_im1 = z_n_im * z_re + z_n_re * z_im;
          z_n_re = z_n_re1;
          z_n_im = z_n_im1;
          th_re = th_re + this.C_re[n] * z_n_re - this.C_im[n] * z_n_im;
          th_im = th_im + this.C_im[n] * z_n_re + this.C_re[n] * z_n_im;
        }
        for (var i2 = 0; i2 < this.iterations; i2++) {
          var th_n_re = th_re;
          var th_n_im = th_im;
          var th_n_re1;
          var th_n_im1;
          var num_re = z_re;
          var num_im = z_im;
          for (n = 2; n <= 6; n++) {
            th_n_re1 = th_n_re * th_re - th_n_im * th_im;
            th_n_im1 = th_n_im * th_re + th_n_re * th_im;
            th_n_re = th_n_re1;
            th_n_im = th_n_im1;
            num_re = num_re + (n - 1) * (this.B_re[n] * th_n_re - this.B_im[n] * th_n_im);
            num_im = num_im + (n - 1) * (this.B_im[n] * th_n_re + this.B_re[n] * th_n_im);
          }
          th_n_re = 1;
          th_n_im = 0;
          var den_re = this.B_re[1];
          var den_im = this.B_im[1];
          for (n = 2; n <= 6; n++) {
            th_n_re1 = th_n_re * th_re - th_n_im * th_im;
            th_n_im1 = th_n_im * th_re + th_n_re * th_im;
            th_n_re = th_n_re1;
            th_n_im = th_n_im1;
            den_re = den_re + n * (this.B_re[n] * th_n_re - this.B_im[n] * th_n_im);
            den_im = den_im + n * (this.B_im[n] * th_n_re + this.B_re[n] * th_n_im);
          }
          var den2 = den_re * den_re + den_im * den_im;
          th_re = (num_re * den_re + num_im * den_im) / den2;
          th_im = (num_im * den_re - num_re * den_im) / den2;
        }
        var d_psi = th_re;
        var d_lambda = th_im;
        var d_psi_n = 1;
        var d_phi = 0;
        for (n = 1; n <= 9; n++) {
          d_psi_n = d_psi_n * d_psi;
          d_phi = d_phi + this.D[n] * d_psi_n;
        }
        var lat = this.lat0 + d_phi * SEC_TO_RAD * 1e5;
        var lon = this.long0 + d_lambda;
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$h = ["New_Zealand_Map_Grid", "nzmg"];
      var nzmg = {
        init: init$h,
        forward: forward$g,
        inverse: inverse$g,
        names: names$h,
        iterations
      };
      function init$g() {
      }
      function forward$f(p2) {
        var lon = p2.x;
        var lat = p2.y;
        var dlon = adjust_lon(lon - this.long0, this.over);
        var x = this.x0 + this.a * dlon;
        var y = this.y0 + this.a * Math.log(Math.tan(Math.PI / 4 + lat / 2.5)) * 1.25;
        p2.x = x;
        p2.y = y;
        return p2;
      }
      function inverse$f(p2) {
        p2.x -= this.x0;
        p2.y -= this.y0;
        var lon = adjust_lon(this.long0 + p2.x / this.a, this.over);
        var lat = 2.5 * (Math.atan(Math.exp(0.8 * p2.y / this.a)) - Math.PI / 4);
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$g = ["Miller_Cylindrical", "mill"];
      var mill = {
        init: init$g,
        forward: forward$f,
        inverse: inverse$f,
        names: names$g
      };
      var MAX_ITER = 20;
      function init$f() {
        if (!this.sphere) {
          this.en = pj_enfn(this.es);
        } else {
          this.n = 1;
          this.m = 0;
          this.es = 0;
          this.C_y = Math.sqrt((this.m + 1) / this.n);
          this.C_x = this.C_y / (this.m + 1);
        }
      }
      function forward$e(p2) {
        var x, y;
        var lon = p2.x;
        var lat = p2.y;
        lon = adjust_lon(lon - this.long0, this.over);
        if (this.sphere) {
          if (!this.m) {
            lat = this.n !== 1 ? Math.asin(this.n * Math.sin(lat)) : lat;
          } else {
            var k = this.n * Math.sin(lat);
            for (var i2 = MAX_ITER; i2; --i2) {
              var V2 = (this.m * lat + Math.sin(lat) - k) / (this.m + Math.cos(lat));
              lat -= V2;
              if (Math.abs(V2) < EPSLN) {
                break;
              }
            }
          }
          x = this.a * this.C_x * lon * (this.m + Math.cos(lat));
          y = this.a * this.C_y * lat;
        } else {
          var s = Math.sin(lat);
          var c2 = Math.cos(lat);
          y = this.a * pj_mlfn(lat, s, c2, this.en);
          x = this.a * lon * c2 / Math.sqrt(1 - this.es * s * s);
        }
        p2.x = x;
        p2.y = y;
        return p2;
      }
      function inverse$e(p2) {
        var lat, temp, lon, s;
        p2.x -= this.x0;
        lon = p2.x / this.a;
        p2.y -= this.y0;
        lat = p2.y / this.a;
        if (this.sphere) {
          lat /= this.C_y;
          if (Math.abs(lat) > HALF_PI) {
            lat = sign(lat) * HALF_PI;
          }
          lon = lon / (this.C_x * (this.m + Math.cos(lat)));
          if (this.m) {
            lat = asinz((this.m * lat + Math.sin(lat)) / this.n);
          } else if (this.n !== 1) {
            lat = asinz(Math.sin(lat) / this.n);
          }
          if (!this.over && Math.abs(lon) > Math.PI) {
            lon = sign(lon) * Math.PI;
          }
          lon = adjust_lon(lon + this.long0, this.over);
        } else {
          lat = pj_inv_mlfn(p2.y / this.a, this.es, this.en);
          if (Math.abs(lat) > HALF_PI) {
            lat = sign(lat) * HALF_PI;
          }
          s = Math.abs(lat);
          if (s < HALF_PI) {
            s = Math.sin(lat);
            temp = p2.x * Math.sqrt(1 - this.es * s * s) / (this.a * Math.cos(lat));
            if (!this.over && Math.abs(temp) > Math.PI) {
              temp = sign(temp) * Math.PI;
            }
            lon = adjust_lon(this.long0 + temp, this.over);
          } else {
            lon = this.long0;
          }
        }
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$f = ["Sinusoidal", "sinu"];
      var sinu = {
        init: init$f,
        forward: forward$e,
        inverse: inverse$e,
        names: names$f
      };
      function init$e() {
        this.sphere = true;
        this.b = this.a;
        this.m = 1;
        this.n = 2.5707963267948966;
        this.es = 0;
        this.C_y = Math.sqrt((this.m + 1) / this.n);
        this.C_x = this.C_y / (this.m + 1);
      }
      var forward$d = forward$e;
      var inverse$d = inverse$e;
      var names$e = ["Eckert_VI", "eck6"];
      var eck6 = {
        init: init$e,
        forward: forward$d,
        inverse: inverse$d,
        names: names$e
      };
      function init$d() {
      }
      function forward$c(p2) {
        var lon = p2.x;
        var lat = p2.y;
        var delta_lon = adjust_lon(lon - this.long0, this.over);
        var theta = lat;
        var con = Math.PI * Math.sin(lat);
        while (true) {
          var delta_theta = -(theta + Math.sin(theta) - con) / (1 + Math.cos(theta));
          theta += delta_theta;
          if (Math.abs(delta_theta) < EPSLN) {
            break;
          }
        }
        theta /= 2;
        if (Math.PI / 2 - Math.abs(lat) < EPSLN) {
          delta_lon = 0;
        }
        var x = 0.900316316158 * this.a * delta_lon * Math.cos(theta) + this.x0;
        var y = 1.4142135623731 * this.a * Math.sin(theta) + this.y0;
        p2.x = x;
        p2.y = y;
        return p2;
      }
      function inverse$c(p2) {
        var theta;
        var arg;
        p2.x -= this.x0;
        p2.y -= this.y0;
        arg = p2.y / (1.4142135623731 * this.a);
        if (Math.abs(arg) > 0.999999999999) {
          arg = sign(arg) * 0.999999999999;
        }
        theta = Math.asin(arg);
        var delta_lon = p2.x / (0.900316316158 * this.a * Math.cos(theta));
        if (!this.over && Math.abs(delta_lon) > Math.PI) {
          delta_lon = sign(delta_lon) * Math.PI;
        }
        var lon = adjust_lon(this.long0 + delta_lon, this.over);
        arg = (2 * theta + Math.sin(2 * theta)) / Math.PI;
        if (Math.abs(arg) > 1) {
          arg = 1;
        }
        var lat = Math.asin(arg);
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$d = ["Mollweide", "moll"];
      var moll = {
        init: init$d,
        forward: forward$c,
        inverse: inverse$c,
        names: names$d
      };
      function imlfn(ml, e0, e1, e2, e3) {
        var phi;
        var dphi;
        phi = ml / e0;
        for (var i2 = 0; i2 < 15; i2++) {
          dphi = (ml - (e0 * phi - e1 * Math.sin(2 * phi) + e2 * Math.sin(4 * phi) - e3 * Math.sin(6 * phi))) / (e0 - 2 * e1 * Math.cos(2 * phi) + 4 * e2 * Math.cos(4 * phi) - 6 * e3 * Math.cos(6 * phi));
          phi += dphi;
          if (Math.abs(dphi) <= 1e-10) {
            return phi;
          }
        }
        return NaN;
      }
      function init$c() {
        if (Math.abs(this.lat1 + this.lat2) < EPSLN) {
          return;
        }
        this.lat2 = this.lat2 || this.lat1;
        this.temp = this.b / this.a;
        this.es = 1 - Math.pow(this.temp, 2);
        this.e = Math.sqrt(this.es);
        this.e0 = e0fn(this.es);
        this.e1 = e1fn(this.es);
        this.e2 = e2fn(this.es);
        this.e3 = e3fn(this.es);
        this.sin_phi = Math.sin(this.lat1);
        this.cos_phi = Math.cos(this.lat1);
        this.ms1 = msfnz(this.e, this.sin_phi, this.cos_phi);
        this.ml1 = mlfn(this.e0, this.e1, this.e2, this.e3, this.lat1);
        if (Math.abs(this.lat1 - this.lat2) < EPSLN) {
          this.ns = this.sin_phi;
        } else {
          this.sin_phi = Math.sin(this.lat2);
          this.cos_phi = Math.cos(this.lat2);
          this.ms2 = msfnz(this.e, this.sin_phi, this.cos_phi);
          this.ml2 = mlfn(this.e0, this.e1, this.e2, this.e3, this.lat2);
          this.ns = (this.ms1 - this.ms2) / (this.ml2 - this.ml1);
        }
        this.g = this.ml1 + this.ms1 / this.ns;
        this.ml0 = mlfn(this.e0, this.e1, this.e2, this.e3, this.lat0);
        this.rh = this.a * (this.g - this.ml0);
      }
      function forward$b(p2) {
        var lon = p2.x;
        var lat = p2.y;
        var rh1;
        if (this.sphere) {
          rh1 = this.a * (this.g - lat);
        } else {
          var ml = mlfn(this.e0, this.e1, this.e2, this.e3, lat);
          rh1 = this.a * (this.g - ml);
        }
        var theta = this.ns * adjust_lon(lon - this.long0, this.over);
        var x = this.x0 + rh1 * Math.sin(theta);
        var y = this.y0 + this.rh - rh1 * Math.cos(theta);
        p2.x = x;
        p2.y = y;
        return p2;
      }
      function inverse$b(p2) {
        p2.x -= this.x0;
        p2.y = this.rh - p2.y + this.y0;
        var con, rh1, lat, lon;
        if (this.ns >= 0) {
          rh1 = Math.sqrt(p2.x * p2.x + p2.y * p2.y);
          con = 1;
        } else {
          rh1 = -Math.sqrt(p2.x * p2.x + p2.y * p2.y);
          con = -1;
        }
        var theta = 0;
        if (rh1 !== 0) {
          theta = Math.atan2(con * p2.x, con * p2.y);
        }
        if (this.sphere) {
          lon = adjust_lon(this.long0 + theta / this.ns, this.over);
          lat = adjust_lat(this.g - rh1 / this.a);
          p2.x = lon;
          p2.y = lat;
          return p2;
        } else {
          var ml = this.g - rh1 / this.a;
          lat = imlfn(ml, this.e0, this.e1, this.e2, this.e3);
          lon = adjust_lon(this.long0 + theta / this.ns, this.over);
          p2.x = lon;
          p2.y = lat;
          return p2;
        }
      }
      var names$c = ["Equidistant_Conic", "eqdc"];
      var eqdc = {
        init: init$c,
        forward: forward$b,
        inverse: inverse$b,
        names: names$c
      };
      function init$b() {
        this.R = this.a;
      }
      function forward$a(p2) {
        var lon = p2.x;
        var lat = p2.y;
        var dlon = adjust_lon(lon - this.long0, this.over);
        var x, y;
        if (Math.abs(lat) <= EPSLN) {
          x = this.x0 + this.R * dlon;
          y = this.y0;
          p2.x = x;
          p2.y = y;
          return p2;
        }
        var theta = asinz(2 * Math.abs(lat / Math.PI));
        if (Math.abs(dlon) <= EPSLN || Math.abs(Math.abs(lat) - HALF_PI) <= EPSLN) {
          x = this.x0;
          if (lat >= 0) {
            y = this.y0 + Math.PI * this.R * Math.tan(0.5 * theta);
          } else {
            y = this.y0 + Math.PI * this.R * -Math.tan(0.5 * theta);
          }
          p2.x = x;
          p2.y = y;
          return p2;
        }
        var al = 0.5 * Math.abs(Math.PI / dlon - dlon / Math.PI);
        var asq = al * al;
        var sinth = Math.sin(theta);
        var costh = Math.cos(theta);
        var g = costh / (sinth + costh - 1);
        var gsq = g * g;
        var m = g * (2 / sinth - 1);
        var msq = m * m;
        var con = Math.PI * this.R * (al * (g - msq) + Math.sqrt(asq * (g - msq) * (g - msq) - (msq + asq) * (gsq - msq))) / (msq + asq);
        if (dlon < 0) {
          con = -con;
        }
        x = this.x0 + con;
        var q = asq + g;
        con = Math.PI * this.R * (m * q - al * Math.sqrt((msq + asq) * (asq + 1) - q * q)) / (msq + asq);
        if (lat >= 0) {
          y = this.y0 + con;
        } else {
          y = this.y0 - con;
        }
        p2.x = x;
        p2.y = y;
        return p2;
      }
      function inverse$a(p2) {
        var lon, lat;
        var xx, yy, xys, c1, c2, c3;
        var a1;
        var m1;
        var con;
        var th1;
        var d;
        p2.x -= this.x0;
        p2.y -= this.y0;
        con = Math.PI * this.R;
        xx = p2.x / con;
        yy = p2.y / con;
        xys = xx * xx + yy * yy;
        if (xys > 1) {
          con = Math.sqrt(xys);
          xx /= con;
          yy /= con;
          xys = 1;
        }
        c1 = -Math.abs(yy) * (1 + xys);
        c2 = c1 - 2 * yy * yy + xx * xx;
        c3 = -2 * c1 + 1 + 2 * yy * yy + xys * xys;
        d = yy * yy / c3 + (2 * c2 * c2 * c2 / c3 / c3 / c3 - 9 * c1 * c2 / c3 / c3) / 27;
        a1 = (c1 - c2 * c2 / 3 / c3) / c3;
        m1 = 2 * Math.sqrt(-a1 / 3);
        con = 3 * d / a1 / m1;
        if (Math.abs(con) > 1) {
          if (con >= 0) {
            con = 1;
          } else {
            con = -1;
          }
        }
        th1 = Math.acos(con) / 3;
        if (p2.y >= 0) {
          lat = (-m1 * Math.cos(th1 + Math.PI / 3) - c2 / 3 / c3) * Math.PI;
        } else {
          lat = -(-m1 * Math.cos(th1 + Math.PI / 3) - c2 / 3 / c3) * Math.PI;
        }
        if (Math.abs(xx) < EPSLN) {
          lon = this.long0;
        } else {
          lon = adjust_lon(this.long0 + Math.PI * (xys - 1 + Math.sqrt(1 + 2 * (xx * xx - yy * yy) + xys * xys)) / 2 / xx, this.over);
        }
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$b = ["Van_der_Grinten_I", "VanDerGrinten", "Van_der_Grinten", "vandg"];
      var vandg = {
        init: init$b,
        forward: forward$a,
        inverse: inverse$a,
        names: names$b
      };
      function vincentyInverse(lat1, lon1, lat2, lon2, a, f) {
        const L = lon2 - lon1;
        const U1 = Math.atan((1 - f) * Math.tan(lat1));
        const U2 = Math.atan((1 - f) * Math.tan(lat2));
        const sinU1 = Math.sin(U1), cosU1 = Math.cos(U1);
        const sinU2 = Math.sin(U2), cosU2 = Math.cos(U2);
        let lambda = L, lambdaP, iterLimit = 100;
        let sinLambda, cosLambda, sinSigma, cosSigma, sigma, sinAlpha, cos2Alpha, cos2SigmaM, C;
        let uSq, A5, B, deltaSigma, s;
        do {
          sinLambda = Math.sin(lambda);
          cosLambda = Math.cos(lambda);
          sinSigma = Math.sqrt(
            cosU2 * sinLambda * (cosU2 * sinLambda) + (cosU1 * sinU2 - sinU1 * cosU2 * cosLambda) * (cosU1 * sinU2 - sinU1 * cosU2 * cosLambda)
          );
          if (sinSigma === 0) {
            return { azi1: 0, s12: 0 };
          }
          cosSigma = sinU1 * sinU2 + cosU1 * cosU2 * cosLambda;
          sigma = Math.atan2(sinSigma, cosSigma);
          sinAlpha = cosU1 * cosU2 * sinLambda / sinSigma;
          cos2Alpha = 1 - sinAlpha * sinAlpha;
          cos2SigmaM = cos2Alpha !== 0 ? cosSigma - 2 * sinU1 * sinU2 / cos2Alpha : 0;
          C = f / 16 * cos2Alpha * (4 + f * (4 - 3 * cos2Alpha));
          lambdaP = lambda;
          lambda = L + (1 - C) * f * sinAlpha * (sigma + C * sinSigma * (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM)));
        } while (Math.abs(lambda - lambdaP) > 1e-12 && --iterLimit > 0);
        if (iterLimit === 0) {
          return { azi1: NaN, s12: NaN };
        }
        uSq = cos2Alpha * (a * a - a * (1 - f) * (a * (1 - f))) / (a * (1 - f) * (a * (1 - f)));
        A5 = 1 + uSq / 16384 * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
        B = uSq / 1024 * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
        deltaSigma = B * sinSigma * (cos2SigmaM + B / 4 * (cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM) - B / 6 * cos2SigmaM * (-3 + 4 * sinSigma * sinSigma) * (-3 + 4 * cos2SigmaM * cos2SigmaM)));
        s = a * (1 - f) * A5 * (sigma - deltaSigma);
        const azi1 = Math.atan2(cosU2 * sinLambda, cosU1 * sinU2 - sinU1 * cosU2 * cosLambda);
        return { azi1, s12: s };
      }
      function vincentyDirect(lat1, lon1, azi1, s12, a, f) {
        const U1 = Math.atan((1 - f) * Math.tan(lat1));
        const sinU1 = Math.sin(U1), cosU1 = Math.cos(U1);
        const sinAlpha1 = Math.sin(azi1), cosAlpha1 = Math.cos(azi1);
        const sigma1 = Math.atan2(sinU1, cosU1 * cosAlpha1);
        const sinAlpha = cosU1 * sinAlpha1;
        const cos2Alpha = 1 - sinAlpha * sinAlpha;
        const uSq = cos2Alpha * (a * a - a * (1 - f) * (a * (1 - f))) / (a * (1 - f) * (a * (1 - f)));
        const A5 = 1 + uSq / 16384 * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
        const B = uSq / 1024 * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
        let sigma = s12 / (a * (1 - f) * A5), sigmaP, iterLimit = 100;
        let cos2SigmaM, sinSigma, cosSigma, deltaSigma;
        do {
          cos2SigmaM = Math.cos(2 * sigma1 + sigma);
          sinSigma = Math.sin(sigma);
          cosSigma = Math.cos(sigma);
          deltaSigma = B * sinSigma * (cos2SigmaM + B / 4 * (cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM) - B / 6 * cos2SigmaM * (-3 + 4 * sinSigma * sinSigma) * (-3 + 4 * cos2SigmaM * cos2SigmaM)));
          sigmaP = sigma;
          sigma = s12 / (a * (1 - f) * A5) + deltaSigma;
        } while (Math.abs(sigma - sigmaP) > 1e-12 && --iterLimit > 0);
        if (iterLimit === 0) {
          return { lat2: NaN, lon2: NaN };
        }
        const tmp = sinU1 * sinSigma - cosU1 * cosSigma * cosAlpha1;
        const lat2 = Math.atan2(
          sinU1 * cosSigma + cosU1 * sinSigma * cosAlpha1,
          (1 - f) * Math.sqrt(sinAlpha * sinAlpha + tmp * tmp)
        );
        const lambda = Math.atan2(
          sinSigma * sinAlpha1,
          cosU1 * cosSigma - sinU1 * sinSigma * cosAlpha1
        );
        const C = f / 16 * cos2Alpha * (4 + f * (4 - 3 * cos2Alpha));
        const L = lambda - (1 - C) * f * sinAlpha * (sigma + C * sinSigma * (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM)));
        const lon2 = lon1 + L;
        return { lat2, lon2 };
      }
      function init$a() {
        this.sin_p12 = Math.sin(this.lat0);
        this.cos_p12 = Math.cos(this.lat0);
        this.f = this.es / (1 + Math.sqrt(1 - this.es));
        this.guam = (this.guam === true || getNormalizedProjName(this.projName).toLowerCase() === "guam_projection") && this.es !== 0;
        if (this.guam) {
          this.en = pj_enfn(this.es);
          this.M1 = pj_mlfn(this.lat0, this.sin_p12, this.cos_p12, this.en);
        }
      }
      function forward$9(p2) {
        var lon = p2.x;
        var lat = p2.y;
        var sinphi = Math.sin(p2.y);
        var cosphi = Math.cos(p2.y);
        var dlon = adjust_lon(lon - this.long0, this.over);
        var e0, e1, e2, e3, Mlp, Ml, c2, kp, cos_c, vars, azi1, t;
        if (this.sphere) {
          if (Math.abs(this.sin_p12 - 1) <= EPSLN) {
            p2.x = this.x0 + this.a * (HALF_PI - lat) * Math.sin(dlon);
            p2.y = this.y0 - this.a * (HALF_PI - lat) * Math.cos(dlon);
            return p2;
          } else if (Math.abs(this.sin_p12 + 1) <= EPSLN) {
            p2.x = this.x0 + this.a * (HALF_PI + lat) * Math.sin(dlon);
            p2.y = this.y0 + this.a * (HALF_PI + lat) * Math.cos(dlon);
            return p2;
          } else {
            cos_c = this.sin_p12 * sinphi + this.cos_p12 * cosphi * Math.cos(dlon);
            c2 = Math.acos(cos_c);
            kp = c2 ? c2 / Math.sin(c2) : 1;
            p2.x = this.x0 + this.a * kp * cosphi * Math.sin(dlon);
            p2.y = this.y0 + this.a * kp * (this.cos_p12 * sinphi - this.sin_p12 * cosphi * Math.cos(dlon));
            return p2;
          }
        } else if (this.guam) {
          t = 1 / Math.sqrt(1 - this.es * sinphi * sinphi);
          p2.x = this.x0 + this.a * dlon * cosphi * t;
          p2.y = this.y0 + this.a * (pj_mlfn(lat, sinphi, cosphi, this.en) - this.M1 + 0.5 * dlon * dlon * cosphi * sinphi * t);
          return p2;
        } else {
          e0 = e0fn(this.es);
          e1 = e1fn(this.es);
          e2 = e2fn(this.es);
          e3 = e3fn(this.es);
          if (Math.abs(this.sin_p12 - 1) <= EPSLN) {
            Mlp = this.a * mlfn(e0, e1, e2, e3, HALF_PI);
            Ml = this.a * mlfn(e0, e1, e2, e3, lat);
            p2.x = this.x0 + (Mlp - Ml) * Math.sin(dlon);
            p2.y = this.y0 - (Mlp - Ml) * Math.cos(dlon);
            return p2;
          } else if (Math.abs(this.sin_p12 + 1) <= EPSLN) {
            Mlp = this.a * mlfn(e0, e1, e2, e3, HALF_PI);
            Ml = this.a * mlfn(e0, e1, e2, e3, lat);
            p2.x = this.x0 + (Mlp + Ml) * Math.sin(dlon);
            p2.y = this.y0 + (Mlp + Ml) * Math.cos(dlon);
            return p2;
          } else {
            if (Math.abs(lon) < EPSLN && Math.abs(lat - this.lat0) < EPSLN) {
              p2.x = this.x0;
              p2.y = this.y0;
              return p2;
            }
            vars = vincentyInverse(this.lat0, this.long0, lat, lon, this.a, this.f);
            azi1 = vars.azi1;
            p2.x = this.x0 + vars.s12 * Math.sin(azi1);
            p2.y = this.y0 + vars.s12 * Math.cos(azi1);
            return p2;
          }
        }
      }
      function inverse$9(p2) {
        p2.x -= this.x0;
        p2.y -= this.y0;
        var rh, z, sinz, cosz, lon, lat, con, e0, e1, e2, e3, Mlp, M2, azi1, s12, vars, x, x2, t, i2;
        if (this.sphere) {
          rh = Math.sqrt(p2.x * p2.x + p2.y * p2.y);
          if (rh > 2 * HALF_PI * this.a) {
            return;
          }
          z = rh / this.a;
          sinz = Math.sin(z);
          cosz = Math.cos(z);
          lon = this.long0;
          if (Math.abs(rh) <= EPSLN) {
            lat = this.lat0;
          } else {
            lat = asinz(cosz * this.sin_p12 + p2.y * sinz * this.cos_p12 / rh);
            con = Math.abs(this.lat0) - HALF_PI;
            if (Math.abs(con) <= EPSLN) {
              if (this.lat0 >= 0) {
                lon = adjust_lon(this.long0 + Math.atan2(p2.x, -p2.y), this.over);
              } else {
                lon = adjust_lon(this.long0 - Math.atan2(-p2.x, p2.y), this.over);
              }
            } else {
              lon = adjust_lon(this.long0 + Math.atan2(p2.x * sinz, rh * this.cos_p12 * cosz - p2.y * this.sin_p12 * sinz), this.over);
            }
          }
          p2.x = lon;
          p2.y = lat;
          return p2;
        } else if (this.guam) {
          x = p2.x / this.a;
          x2 = 0.5 * x * x;
          lat = this.lat0;
          for (i2 = 0; i2 < 3; ++i2) {
            t = this.e * Math.sin(lat);
            t = Math.sqrt(1 - t * t);
            lat = pj_inv_mlfn(this.M1 + p2.y / this.a - x2 * Math.tan(lat) * t, this.es, this.en);
          }
          p2.x = adjust_lon(this.long0 + x * t / Math.cos(lat), this.over);
          p2.y = lat;
          return p2;
        } else {
          e0 = e0fn(this.es);
          e1 = e1fn(this.es);
          e2 = e2fn(this.es);
          e3 = e3fn(this.es);
          if (Math.abs(this.sin_p12 - 1) <= EPSLN) {
            Mlp = this.a * mlfn(e0, e1, e2, e3, HALF_PI);
            rh = Math.sqrt(p2.x * p2.x + p2.y * p2.y);
            M2 = Mlp - rh;
            lat = imlfn(M2 / this.a, e0, e1, e2, e3);
            lon = adjust_lon(this.long0 + Math.atan2(p2.x, -1 * p2.y), this.over);
            p2.x = lon;
            p2.y = lat;
            return p2;
          } else if (Math.abs(this.sin_p12 + 1) <= EPSLN) {
            Mlp = this.a * mlfn(e0, e1, e2, e3, HALF_PI);
            rh = Math.sqrt(p2.x * p2.x + p2.y * p2.y);
            M2 = rh - Mlp;
            lat = imlfn(M2 / this.a, e0, e1, e2, e3);
            lon = adjust_lon(this.long0 + Math.atan2(p2.x, p2.y), this.over);
            p2.x = lon;
            p2.y = lat;
            return p2;
          } else {
            azi1 = Math.atan2(p2.x, p2.y);
            s12 = Math.sqrt(p2.x * p2.x + p2.y * p2.y);
            vars = vincentyDirect(this.lat0, this.long0, azi1, s12, this.a, this.f);
            p2.x = vars.lon2;
            p2.y = vars.lat2;
            return p2;
          }
        }
      }
      var names$a = ["Azimuthal_Equidistant", "Guam_Projection", "aeqd"];
      var aeqd = {
        init: init$a,
        forward: forward$9,
        inverse: inverse$9,
        names: names$a
      };
      var N_POLE = 1;
      var S_POLE = 2;
      var EQUIT = 3;
      var OBLIQ = 4;
      function init$9() {
        var lat0 = this.lat0 || 0;
        this.sin_p14 = Math.sin(lat0);
        this.cos_p14 = Math.cos(lat0);
        this.sinalpha = Math.sin(this.alpha || 0);
        this.cosalpha = Math.cos(this.alpha || 0);
        if (Math.abs(Math.abs(lat0) - HALF_PI) <= EPSLN) {
          this.mode = lat0 < 0 ? S_POLE : N_POLE;
        } else if (Math.abs(lat0) > EPSLN) {
          this.mode = OBLIQ;
        } else {
          this.mode = EQUIT;
        }
        this.nu0 = 1 / Math.sqrt(1 - this.es * this.sin_p14 * this.sin_p14);
        this.y_shift = this.es * this.nu0 * this.sin_p14 * this.cos_p14;
        this.y_scale = 1 / Math.sqrt(1 - this.es * this.cos_p14 * this.cos_p14);
      }
      function forward$8(p2) {
        var sinphi, cosphi;
        var dlon;
        var coslon;
        var g, x, y, xp, yp, nu, ak;
        var lon = p2.x;
        var lat = p2.y;
        dlon = adjust_lon(lon - (this.long0 || 0), this.over);
        sinphi = Math.sin(lat);
        cosphi = Math.cos(lat);
        coslon = Math.cos(dlon);
        g = this.sin_p14 * sinphi + this.cos_p14 * cosphi * coslon;
        if (g > 0 || Math.abs(g) <= EPSLN) {
          ak = this.a * this.k0;
          nu = 1 / Math.sqrt(1 - this.es * sinphi * sinphi);
          xp = ak * nu * cosphi * Math.sin(dlon);
          yp = ak * (nu * (sinphi * this.cos_p14 - cosphi * this.sin_p14 * coslon) + this.es * (this.nu0 * this.sin_p14 - nu * sinphi) * this.cos_p14);
          x = (this.x0 || 0) + this.cosalpha * xp - this.sinalpha * yp;
          y = (this.y0 || 0) + this.sinalpha * xp + this.cosalpha * yp;
        }
        p2.x = x;
        p2.y = y;
        return p2;
      }
      function inverse$8(p2) {
        var rh;
        var z;
        var sinz, cosz;
        var con;
        var lon, lat;
        var long0, lat0;
        var xf, yf, yr, rh2, sinphi2, sinphi, cosphi, sinlam, coslam;
        var nu, rho, j11, j12, j21, j22, det, dx, dy, dphi, dlam, i2;
        xf = p2.x - (this.x0 || 0);
        yf = p2.y - (this.y0 || 0);
        p2.x = (this.cosalpha * xf + this.sinalpha * yf) / this.k0;
        p2.y = (-this.sinalpha * xf + this.cosalpha * yf) / this.k0;
        if (this.es !== 0) {
          xf = p2.x / this.a;
          yf = p2.y / this.a;
          if (this.mode === N_POLE || this.mode === S_POLE) {
            rh2 = xf * xf + yf * yf;
            if (rh2 >= 1 - 1e-15) {
              if (rh2 - 1 > EPSLN) {
                return null;
              }
              lat = 0;
            } else {
              lat = Math.acos(Math.sqrt(rh2 * (1 - this.es) / (1 - this.es * rh2))) * (this.mode === N_POLE ? 1 : -1);
            }
            lon = Math.atan2(xf, yf * (this.mode === N_POLE ? -1 : 1));
          } else if (this.mode === EQUIT) {
            yr = yf * this.a / this.b;
            if (xf * xf + yr * yr > 1 + 1e-11) {
              return null;
            }
            con = (1 - this.es) / yf;
            sinphi2 = yf === 0 ? 0 : 1 / (con * con + this.es);
            if (sinphi2 > 1 - 1e-11) {
              lat = HALF_PI * (yf > 0 ? 1 : -1);
              lon = 0;
            } else {
              lat = Math.asin(Math.sqrt(sinphi2)) * (yf > 0 ? 1 : -1);
              sinlam = xf * Math.sqrt((1 - this.es * sinphi2) / (1 - sinphi2));
              lon = Math.abs(sinlam) - 1 > -1e-15 ? HALF_PI * (xf > 0 ? 1 : -1) : Math.asin(sinlam);
            }
          } else {
            yr = (yf - this.y_shift) / this.y_scale;
            rh2 = xf * xf + yr * yr;
            if (rh2 > 1 + 1e-11) {
              return null;
            }
            rh = Math.sqrt(rh2);
            if (rh <= EPSLN) {
              lat = this.lat0;
              lon = 0;
            } else {
              sinz = Math.min(rh, 1);
              cosz = Math.sqrt(1 - sinz * sinz);
              sinphi = cosz * this.sin_p14 + yr * sinz * this.cos_p14 / rh;
              lat = asinz(sinphi);
              lon = Math.atan2(xf * sinz * this.cos_p14, (cosz - this.sin_p14 * sinphi) * rh);
            }
            for (i2 = 0; i2 < 20; i2++) {
              sinphi = Math.sin(lat);
              cosphi = Math.cos(lat);
              sinlam = Math.sin(lon);
              coslam = Math.cos(lon);
              con = 1 - this.es * sinphi * sinphi;
              nu = 1 / Math.sqrt(con);
              rho = (1 - this.es) * nu / con;
              j11 = -rho * sinphi * sinlam;
              j12 = nu * cosphi * coslam;
              j21 = rho * (cosphi * this.cos_p14 + sinphi * this.sin_p14 * coslam);
              j22 = nu * this.sin_p14 * cosphi * sinlam;
              det = j11 * j22 - j12 * j21;
              dx = xf - nu * cosphi * sinlam;
              dy = yf - (nu * (sinphi * this.cos_p14 - cosphi * this.sin_p14 * coslam) + this.es * (this.nu0 * this.sin_p14 - nu * sinphi) * this.cos_p14);
              if (Math.abs(dx) < 1e-15 && Math.abs(dy) < 1e-15) {
                break;
              }
              dphi = (j22 * dx - j12 * dy) / det;
              dlam = (-j21 * dx + j11 * dy) / det;
              lat += dphi;
              if (lat > HALF_PI) {
                lat = HALF_PI - (lat - HALF_PI);
                lon = adjust_lon(lon + Math.PI);
              } else if (lat < -HALF_PI) {
                lat = -HALF_PI + (-HALF_PI - lat);
                lon = adjust_lon(lon + Math.PI);
              }
              lon += dlam;
              if (Math.abs(dphi) < 1e-12 && Math.abs(dlam) < 1e-12) {
                break;
              }
            }
            if (i2 === 20) {
              return null;
            }
          }
          p2.x = adjust_lon(lon + (this.long0 || 0), this.over);
          p2.y = lat;
          return p2;
        }
        rh = Math.sqrt(p2.x * p2.x + p2.y * p2.y);
        z = asinz(rh / this.a);
        sinz = Math.sin(z);
        cosz = Math.cos(z);
        long0 = this.long0 || 0;
        lat0 = this.lat0 || 0;
        lon = long0;
        if (Math.abs(rh) <= EPSLN) {
          lat = lat0;
          p2.x = lon;
          p2.y = lat;
          return p2;
        }
        lat = asinz(cosz * this.sin_p14 + p2.y * sinz * this.cos_p14 / rh);
        con = Math.abs(lat0) - HALF_PI;
        if (Math.abs(con) <= EPSLN) {
          if (lat0 >= 0) {
            lon = adjust_lon(long0 + Math.atan2(p2.x, -p2.y), this.over);
          } else {
            lon = adjust_lon(long0 - Math.atan2(-p2.x, p2.y), this.over);
          }
          p2.x = lon;
          p2.y = lat;
          return p2;
        }
        lon = adjust_lon(long0 + Math.atan2(p2.x * sinz, rh * this.cos_p14 * cosz - p2.y * this.sin_p14 * sinz), this.over);
        p2.x = lon;
        p2.y = lat;
        return p2;
      }
      var names$9 = ["Orthographic", "Local_Orthographic", "ortho"];
      var ortho = {
        init: init$9,
        forward: forward$8,
        inverse: inverse$8,
        names: names$9
      };
      var FACE_ENUM = {
        FRONT: 1,
        RIGHT: 2,
        BACK: 3,
        LEFT: 4,
        TOP: 5,
        BOTTOM: 6
      };
      var AREA_ENUM = {
        AREA_0: 1,
        AREA_1: 2,
        AREA_2: 3,
        AREA_3: 4
      };
      function init$8() {
        this.lat_ts = this.lat_ts || 0;
        this.title = this.title || "Quadrilateralized Spherical Cube";
        if (this.lat0 >= HALF_PI - FORTPI / 2) {
          this.face = FACE_ENUM.TOP;
        } else if (this.lat0 <= -(HALF_PI - FORTPI / 2)) {
          this.face = FACE_ENUM.BOTTOM;
        } else if (Math.abs(this.long0) <= FORTPI) {
          this.face = FACE_ENUM.FRONT;
        } else if (Math.abs(this.long0) <= HALF_PI + FORTPI) {
          this.face = this.long0 > 0 ? FACE_ENUM.RIGHT : FACE_ENUM.LEFT;
        } else {
          this.face = FACE_ENUM.BACK;
        }
        if (this.es !== 0) {
          this.one_minus_f = 1 - (this.a - this.b) / this.a;
          this.one_minus_f_squared = this.one_minus_f * this.one_minus_f;
        }
      }
      function forward$7(p2) {
        var xy = { x: 0, y: 0 };
        var lat, lon;
        var theta, phi;
        var t, mu;
        var area = { value: 0 };
        p2.x -= this.long0;
        if (this.es !== 0) {
          lat = Math.atan(this.one_minus_f_squared * Math.tan(p2.y));
        } else {
          lat = p2.y;
        }
        lon = p2.x;
        if (this.face === FACE_ENUM.TOP) {
          phi = HALF_PI - lat;
          if (lon >= FORTPI && lon <= HALF_PI + FORTPI) {
            area.value = AREA_ENUM.AREA_0;
            theta = lon - HALF_PI;
          } else if (lon > HALF_PI + FORTPI || lon <= -(HALF_PI + FORTPI)) {
            area.value = AREA_ENUM.AREA_1;
            theta = lon > 0 ? lon - SPI : lon + SPI;
          } else if (lon > -(HALF_PI + FORTPI) && lon <= -FORTPI) {
            area.value = AREA_ENUM.AREA_2;
            theta = lon + HALF_PI;
          } else {
            area.value = AREA_ENUM.AREA_3;
            theta = lon;
          }
        } else if (this.face === FACE_ENUM.BOTTOM) {
          phi = HALF_PI + lat;
          if (lon >= FORTPI && lon <= HALF_PI + FORTPI) {
            area.value = AREA_ENUM.AREA_0;
            theta = -lon + HALF_PI;
          } else if (lon < FORTPI && lon >= -FORTPI) {
            area.value = AREA_ENUM.AREA_1;
            theta = -lon;
          } else if (lon < -FORTPI && lon >= -(HALF_PI + FORTPI)) {
            area.value = AREA_ENUM.AREA_2;
            theta = -lon - HALF_PI;
          } else {
            area.value = AREA_ENUM.AREA_3;
            theta = lon > 0 ? -lon + SPI : -lon - SPI;
          }
        } else {
          var q, r, s;
          var sinlat, coslat;
          var sinlon, coslon;
          if (this.face === FACE_ENUM.RIGHT) {
            lon = qsc_shift_lon_origin(lon, +HALF_PI);
          } else if (this.face === FACE_ENUM.BACK) {
            lon = qsc_shift_lon_origin(lon, +SPI);
          } else if (this.face === FACE_ENUM.LEFT) {
            lon = qsc_shift_lon_origin(lon, -HALF_PI);
          }
          sinlat = Math.sin(lat);
          coslat = Math.cos(lat);
          sinlon = Math.sin(lon);
          coslon = Math.cos(lon);
          q = coslat * coslon;
          r = coslat * sinlon;
          s = sinlat;
          if (this.face === FACE_ENUM.FRONT) {
            phi = Math.acos(q);
            theta = qsc_fwd_equat_face_theta(phi, s, r, area);
          } else if (this.face === FACE_ENUM.RIGHT) {
            phi = Math.acos(r);
            theta = qsc_fwd_equat_face_theta(phi, s, -q, area);
          } else if (this.face === FACE_ENUM.BACK) {
            phi = Math.acos(-q);
            theta = qsc_fwd_equat_face_theta(phi, s, -r, area);
          } else if (this.face === FACE_ENUM.LEFT) {
            phi = Math.acos(-r);
            theta = qsc_fwd_equat_face_theta(phi, s, q, area);
          } else {
            phi = theta = 0;
            area.value = AREA_ENUM.AREA_0;
          }
        }
        mu = Math.atan(12 / SPI * (theta + Math.acos(Math.sin(theta) * Math.cos(FORTPI)) - HALF_PI));
        t = Math.sqrt((1 - Math.cos(phi)) / (Math.cos(mu) * Math.cos(mu)) / (1 - Math.cos(Math.atan(1 / Math.cos(theta)))));
        if (area.value === AREA_ENUM.AREA_1) {
          mu += HALF_PI;
        } else if (area.value === AREA_ENUM.AREA_2) {
          mu += SPI;
        } else if (area.value === AREA_ENUM.AREA_3) {
          mu += 1.5 * SPI;
        }
        xy.x = t * Math.cos(mu);
        xy.y = t * Math.sin(mu);
        xy.x = xy.x * this.a + this.x0;
        xy.y = xy.y * this.a + this.y0;
        p2.x = xy.x;
        p2.y = xy.y;
        return p2;
      }
      function inverse$7(p2) {
        var lp = { lam: 0, phi: 0 };
        var mu, nu, cosmu, tannu;
        var tantheta, theta, cosphi, phi;
        var t;
        var area = { value: 0 };
        p2.x = (p2.x - this.x0) / this.a;
        p2.y = (p2.y - this.y0) / this.a;
        nu = Math.atan(Math.sqrt(p2.x * p2.x + p2.y * p2.y));
        mu = Math.atan2(p2.y, p2.x);
        if (p2.x >= 0 && p2.x >= Math.abs(p2.y)) {
          area.value = AREA_ENUM.AREA_0;
        } else if (p2.y >= 0 && p2.y >= Math.abs(p2.x)) {
          area.value = AREA_ENUM.AREA_1;
          mu -= HALF_PI;
        } else if (p2.x < 0 && -p2.x >= Math.abs(p2.y)) {
          area.value = AREA_ENUM.AREA_2;
          mu = mu < 0 ? mu + SPI : mu - SPI;
        } else {
          area.value = AREA_ENUM.AREA_3;
          mu += HALF_PI;
        }
        t = SPI / 12 * Math.tan(mu);
        tantheta = Math.sin(t) / (Math.cos(t) - 1 / Math.sqrt(2));
        theta = Math.atan(tantheta);
        cosmu = Math.cos(mu);
        tannu = Math.tan(nu);
        cosphi = 1 - cosmu * cosmu * tannu * tannu * (1 - Math.cos(Math.atan(1 / Math.cos(theta))));
        if (cosphi < -1) {
          cosphi = -1;
        } else if (cosphi > 1) {
          cosphi = 1;
        }
        if (this.face === FACE_ENUM.TOP) {
          phi = Math.acos(cosphi);
          lp.phi = HALF_PI - phi;
          if (area.value === AREA_ENUM.AREA_0) {
            lp.lam = theta + HALF_PI;
          } else if (area.value === AREA_ENUM.AREA_1) {
            lp.lam = theta < 0 ? theta + SPI : theta - SPI;
          } else if (area.value === AREA_ENUM.AREA_2) {
            lp.lam = theta - HALF_PI;
          } else {
            lp.lam = theta;
          }
        } else if (this.face === FACE_ENUM.BOTTOM) {
          phi = Math.acos(cosphi);
          lp.phi = phi - HALF_PI;
          if (area.value === AREA_ENUM.AREA_0) {
            lp.lam = -theta + HALF_PI;
          } else if (area.value === AREA_ENUM.AREA_1) {
            lp.lam = -theta;
          } else if (area.value === AREA_ENUM.AREA_2) {
            lp.lam = -theta - HALF_PI;
          } else {
            lp.lam = theta < 0 ? -theta - SPI : -theta + SPI;
          }
        } else {
          var q, r, s;
          q = cosphi;
          t = q * q;
          if (t >= 1) {
            s = 0;
          } else {
            s = Math.sqrt(1 - t) * Math.sin(theta);
          }
          t += s * s;
          if (t >= 1) {
            r = 0;
          } else {
            r = Math.sqrt(1 - t);
          }
          if (area.value === AREA_ENUM.AREA_1) {
            t = r;
            r = -s;
            s = t;
          } else if (area.value === AREA_ENUM.AREA_2) {
            r = -r;
            s = -s;
          } else if (area.value === AREA_ENUM.AREA_3) {
            t = r;
            r = s;
            s = -t;
          }
          if (this.face === FACE_ENUM.RIGHT) {
            t = q;
            q = -r;
            r = t;
          } else if (this.face === FACE_ENUM.BACK) {
            q = -q;
            r = -r;
          } else if (this.face === FACE_ENUM.LEFT) {
            t = q;
            q = r;
            r = -t;
          }
          lp.phi = Math.acos(-s) - HALF_PI;
          lp.lam = Math.atan2(r, q);
          if (this.face === FACE_ENUM.RIGHT) {
            lp.lam = qsc_shift_lon_origin(lp.lam, -HALF_PI);
          } else if (this.face === FACE_ENUM.BACK) {
            lp.lam = qsc_shift_lon_origin(lp.lam, -SPI);
          } else if (this.face === FACE_ENUM.LEFT) {
            lp.lam = qsc_shift_lon_origin(lp.lam, +HALF_PI);
          }
        }
        if (this.es !== 0) {
          var invert_sign;
          var tanphi, xa;
          invert_sign = lp.phi < 0 ? 1 : 0;
          tanphi = Math.tan(lp.phi);
          xa = this.b / Math.sqrt(tanphi * tanphi + this.one_minus_f_squared);
          lp.phi = Math.atan(Math.sqrt(this.a * this.a - xa * xa) / (this.one_minus_f * xa));
          if (invert_sign) {
            lp.phi = -lp.phi;
          }
        }
        lp.lam += this.long0;
        p2.x = lp.lam;
        p2.y = lp.phi;
        return p2;
      }
      function qsc_fwd_equat_face_theta(phi, y, x, area) {
        var theta;
        if (phi < EPSLN) {
          area.value = AREA_ENUM.AREA_0;
          theta = 0;
        } else {
          theta = Math.atan2(y, x);
          if (Math.abs(theta) <= FORTPI) {
            area.value = AREA_ENUM.AREA_0;
          } else if (theta > FORTPI && theta <= HALF_PI + FORTPI) {
            area.value = AREA_ENUM.AREA_1;
            theta -= HALF_PI;
          } else if (theta > HALF_PI + FORTPI || theta <= -(HALF_PI + FORTPI)) {
            area.value = AREA_ENUM.AREA_2;
            theta = theta >= 0 ? theta - SPI : theta + SPI;
          } else {
            area.value = AREA_ENUM.AREA_3;
            theta += HALF_PI;
          }
        }
        return theta;
      }
      function qsc_shift_lon_origin(lon, offset) {
        var slon = lon + offset;
        if (slon < -SPI) {
          slon += TWO_PI;
        } else if (slon > +SPI) {
          slon -= TWO_PI;
        }
        return slon;
      }
      var names$8 = ["Quadrilateralized Spherical Cube", "Quadrilateralized_Spherical_Cube", "qsc"];
      var qsc = {
        init: init$8,
        forward: forward$7,
        inverse: inverse$7,
        names: names$8
      };
      var COEFS_X = [
        [1, 22199e-21, -715515e-10, 31103e-10],
        [0.9986, -482243e-9, -24897e-9, -13309e-10],
        [0.9954, -83103e-8, -448605e-10, -986701e-12],
        [0.99, -135364e-8, -59661e-9, 36777e-10],
        [0.9822, -167442e-8, -449547e-11, -572411e-11],
        [0.973, -214868e-8, -903571e-10, 18736e-12],
        [0.96, -305085e-8, -900761e-10, 164917e-11],
        [0.9427, -382792e-8, -653386e-10, -26154e-10],
        [0.9216, -467746e-8, -10457e-8, 481243e-11],
        [0.8962, -536223e-8, -323831e-10, -543432e-11],
        [0.8679, -609363e-8, -113898e-9, 332484e-11],
        [0.835, -698325e-8, -640253e-10, 934959e-12],
        [0.7986, -755338e-8, -500009e-10, 935324e-12],
        [0.7597, -798324e-8, -35971e-9, -227626e-11],
        [0.7186, -851367e-8, -701149e-10, -86303e-10],
        [0.6732, -986209e-8, -199569e-9, 191974e-10],
        [0.6213, -0.010418, 883923e-10, 624051e-11],
        [0.5722, -906601e-8, 182e-6, 624051e-11],
        [0.5322, -677797e-8, 275608e-9, 624051e-11]
      ];
      var COEFS_Y = [
        [-520417e-23, 0.0124, 121431e-23, -845284e-16],
        [0.062, 0.0124, -126793e-14, 422642e-15],
        [0.124, 0.0124, 507171e-14, -160604e-14],
        [0.186, 0.0123999, -190189e-13, 600152e-14],
        [0.248, 0.0124002, 710039e-13, -224e-10],
        [0.31, 0.0123992, -264997e-12, 835986e-13],
        [0.372, 0.0124029, 988983e-12, -311994e-12],
        [0.434, 0.0123893, -369093e-11, -435621e-12],
        [0.4958, 0.0123198, -102252e-10, -345523e-12],
        [0.5571, 0.0121916, -154081e-10, -582288e-12],
        [0.6176, 0.0119938, -241424e-10, -525327e-12],
        [0.6769, 0.011713, -320223e-10, -516405e-12],
        [0.7346, 0.0113541, -397684e-10, -609052e-12],
        [0.7903, 0.0109107, -489042e-10, -104739e-11],
        [0.8435, 0.0103431, -64615e-9, -140374e-14],
        [0.8936, 969686e-8, -64636e-9, -8547e-9],
        [0.9394, 840947e-8, -192841e-9, -42106e-10],
        [0.9761, 616527e-8, -256e-6, -42106e-10],
        [1, 328947e-8, -319159e-9, -42106e-10]
      ];
      var FXC = 0.8487;
      var FYC = 1.3523;
      var C1 = R2D / 5;
      var RC1 = 1 / C1;
      var NODES = 18;
      var poly3_val = function(coefs, x) {
        return coefs[0] + x * (coefs[1] + x * (coefs[2] + x * coefs[3]));
      };
      var poly3_der = function(coefs, x) {
        return coefs[1] + x * (2 * coefs[2] + x * 3 * coefs[3]);
      };
      function newton_rapshon(f_df, start2, max_err, iters) {
        var x = start2;
        for (; iters; --iters) {
          var upd = f_df(x);
          x -= upd;
          if (Math.abs(upd) < max_err) {
            break;
          }
        }
        return x;
      }
      function init$7() {
        this.es = 0;
        this.title = this.title || "Robinson";
      }
      function forward$6(ll) {
        var lon = adjust_lon(ll.x - this.long0, this.over);
        var dphi = Math.abs(ll.y);
        var i2 = Math.floor(dphi * C1);
        if (i2 < 0) {
          i2 = 0;
        } else if (i2 >= NODES) {
          i2 = NODES - 1;
        }
        dphi = R2D * (dphi - RC1 * i2);
        var xy = {
          x: poly3_val(COEFS_X[i2], dphi) * lon,
          y: poly3_val(COEFS_Y[i2], dphi)
        };
        if (ll.y < 0) {
          xy.y = -xy.y;
        }
        xy.x = xy.x * this.a * FXC + this.x0;
        xy.y = xy.y * this.a * FYC + this.y0;
        if (ll.z !== void 0) {
          xy.z = ll.z;
        }
        if (ll.m !== void 0) {
          xy.m = ll.m;
        }
        return xy;
      }
      function inverse$6(xy) {
        var ll = {
          x: (xy.x - this.x0) / (this.a * FXC),
          y: Math.abs(xy.y - this.y0) / (this.a * FYC)
        };
        if (ll.y >= 1) {
          ll.x /= COEFS_X[NODES][0];
          ll.y = xy.y < 0 ? -HALF_PI : HALF_PI;
        } else {
          var i2 = Math.floor(ll.y * NODES);
          if (i2 < 0) {
            i2 = 0;
          } else if (i2 >= NODES) {
            i2 = NODES - 1;
          }
          for (; ; ) {
            if (COEFS_Y[i2][0] > ll.y) {
              --i2;
            } else if (COEFS_Y[i2 + 1][0] <= ll.y) {
              ++i2;
            } else {
              break;
            }
          }
          var coefs = COEFS_Y[i2];
          var t = 5 * (ll.y - coefs[0]) / (COEFS_Y[i2 + 1][0] - coefs[0]);
          t = newton_rapshon(function(x) {
            return (poly3_val(coefs, x) - ll.y) / poly3_der(coefs, x);
          }, t, EPSLN, 100);
          ll.x /= poly3_val(COEFS_X[i2], t);
          ll.y = (5 * i2 + t) * D2R$1;
          if (xy.y < 0) {
            ll.y = -ll.y;
          }
        }
        if (!this.over && Math.abs(ll.x) > Math.PI) {
          ll.x = sign(ll.x) * Math.PI;
        }
        ll.x = adjust_lon(ll.x + this.long0, this.over);
        if (xy.z !== void 0) {
          ll.z = xy.z;
        }
        if (xy.m !== void 0) {
          ll.m = xy.m;
        }
        return ll;
      }
      var names$7 = ["Robinson", "robin"];
      var robin = {
        init: init$7,
        forward: forward$6,
        inverse: inverse$6,
        names: names$7
      };
      function init$6() {
        this.name = "geocent";
      }
      function forward$5(p2) {
        var point = geodeticToGeocentric(p2, this.es, this.a);
        return point;
      }
      function inverse$5(p2) {
        var point = geocentricToGeodetic(p2, this.es, this.a, this.b);
        return point;
      }
      var names$6 = ["Geocentric", "geocentric", "geocent", "Geocent"];
      var geocent = {
        init: init$6,
        forward: forward$5,
        inverse: inverse$5,
        names: names$6
      };
      var mode = {
        N_POLE: 0,
        S_POLE: 1,
        EQUIT: 2,
        OBLIQ: 3
      };
      var params = {
        h: { def: 1e5, num: true },
        // default is Karman line, no default in PROJ.7
        azi: { def: 0, num: true, degrees: true },
        // default is North
        tilt: { def: 0, num: true, degrees: true },
        // default is Nadir
        long0: { def: 0, num: true },
        // default is Greenwich, conversion to rad is automatic
        lat0: { def: 0, num: true }
        // default is Equator, conversion to rad is automatic
      };
      function init$5() {
        Object.keys(params).forEach(function(p2) {
          if (typeof this[p2] === "undefined") {
            this[p2] = params[p2].def;
          } else if (params[p2].num && isNaN(this[p2])) {
            throw new Error("Invalid parameter value, must be numeric " + p2 + " = " + this[p2]);
          } else if (params[p2].num) {
            this[p2] = parseFloat(this[p2]);
          }
          if (params[p2].degrees) {
            this[p2] = this[p2] * D2R$1;
          }
        }.bind(this));
        if (Math.abs(Math.abs(this.lat0) - HALF_PI) < EPSLN) {
          this.mode = this.lat0 < 0 ? mode.S_POLE : mode.N_POLE;
        } else if (Math.abs(this.lat0) < EPSLN) {
          this.mode = mode.EQUIT;
        } else {
          this.mode = mode.OBLIQ;
          this.sinph0 = Math.sin(this.lat0);
          this.cosph0 = Math.cos(this.lat0);
        }
        this.pn1 = this.h / this.a;
        if (this.pn1 <= 0 || this.pn1 > 1e10) {
          throw new Error("Invalid height");
        }
        this.p = 1 + this.pn1;
        this.rp = 1 / this.p;
        this.h1 = 1 / this.pn1;
        this.pfact = (this.p + 1) * this.h1;
        this.es = 0;
        var omega = this.tilt;
        var gamma = this.azi;
        this.cg = Math.cos(gamma);
        this.sg = Math.sin(gamma);
        this.cw = Math.cos(omega);
        this.sw = Math.sin(omega);
      }
      function forward$4(p2) {
        p2.x -= this.long0;
        var sinphi = Math.sin(p2.y);
        var cosphi = Math.cos(p2.y);
        var coslam = Math.cos(p2.x);
        var x, y;
        switch (this.mode) {
          case mode.OBLIQ:
            y = this.sinph0 * sinphi + this.cosph0 * cosphi * coslam;
            break;
          case mode.EQUIT:
            y = cosphi * coslam;
            break;
          case mode.S_POLE:
            y = -sinphi;
            break;
          case mode.N_POLE:
            y = sinphi;
            break;
        }
        y = this.pn1 / (this.p - y);
        x = y * cosphi * Math.sin(p2.x);
        switch (this.mode) {
          case mode.OBLIQ:
            y *= this.cosph0 * sinphi - this.sinph0 * cosphi * coslam;
            break;
          case mode.EQUIT:
            y *= sinphi;
            break;
          case mode.N_POLE:
            y *= -(cosphi * coslam);
            break;
          case mode.S_POLE:
            y *= cosphi * coslam;
            break;
        }
        var yt, ba;
        yt = y * this.cg + x * this.sg;
        ba = 1 / (yt * this.sw * this.h1 + this.cw);
        x = (x * this.cg - y * this.sg) * this.cw * ba;
        y = yt * ba;
        p2.x = x * this.a;
        p2.y = y * this.a;
        return p2;
      }
      function inverse$4(p2) {
        p2.x /= this.a;
        p2.y /= this.a;
        var r = { x: p2.x, y: p2.y };
        var bm, bq, yt;
        yt = 1 / (this.pn1 - p2.y * this.sw);
        bm = this.pn1 * p2.x * yt;
        bq = this.pn1 * p2.y * this.cw * yt;
        p2.x = bm * this.cg + bq * this.sg;
        p2.y = bq * this.cg - bm * this.sg;
        var rh = hypot(p2.x, p2.y);
        if (Math.abs(rh) < EPSLN) {
          r.x = 0;
          r.y = p2.y;
        } else {
          var cosz, sinz;
          sinz = 1 - rh * rh * this.pfact;
          sinz = (this.p - Math.sqrt(sinz)) / (this.pn1 / rh + rh / this.pn1);
          cosz = Math.sqrt(1 - sinz * sinz);
          switch (this.mode) {
            case mode.OBLIQ:
              r.y = Math.asin(cosz * this.sinph0 + p2.y * sinz * this.cosph0 / rh);
              p2.y = (cosz - this.sinph0 * Math.sin(r.y)) * rh;
              p2.x *= sinz * this.cosph0;
              break;
            case mode.EQUIT:
              r.y = Math.asin(p2.y * sinz / rh);
              p2.y = cosz * rh;
              p2.x *= sinz;
              break;
            case mode.N_POLE:
              r.y = Math.asin(cosz);
              p2.y = -p2.y;
              break;
            case mode.S_POLE:
              r.y = -Math.asin(cosz);
              break;
          }
          r.x = Math.atan2(p2.x, p2.y);
        }
        p2.x = r.x + this.long0;
        p2.y = r.y;
        return p2;
      }
      var names$5 = ["Tilted_Perspective", "tpers"];
      var tpers = {
        init: init$5,
        forward: forward$4,
        inverse: inverse$4,
        names: names$5
      };
      function init$4() {
        this.flip_axis = this.sweep === "x" ? 1 : 0;
        this.h = Number(this.h);
        this.radius_g_1 = this.h / this.a;
        if (this.radius_g_1 <= 0 || this.radius_g_1 > 1e10) {
          throw new Error();
        }
        this.radius_g = 1 + this.radius_g_1;
        this.C = this.radius_g * this.radius_g - 1;
        if (this.es !== 0) {
          var one_es = 1 - this.es;
          var rone_es = 1 / one_es;
          this.radius_p = Math.sqrt(one_es);
          this.radius_p2 = one_es;
          this.radius_p_inv2 = rone_es;
          this.shape = "ellipse";
        } else {
          this.radius_p = 1;
          this.radius_p2 = 1;
          this.radius_p_inv2 = 1;
          this.shape = "sphere";
        }
        if (!this.title) {
          this.title = "Geostationary Satellite View";
        }
      }
      function forward$3(p2) {
        var lon = p2.x;
        var lat = p2.y;
        var tmp, v_x, v_y, v_z;
        lon = lon - this.long0;
        if (this.shape === "ellipse") {
          lat = Math.atan(this.radius_p2 * Math.tan(lat));
          var r = this.radius_p / hypot(this.radius_p * Math.cos(lat), Math.sin(lat));
          v_x = r * Math.cos(lon) * Math.cos(lat);
          v_y = r * Math.sin(lon) * Math.cos(lat);
          v_z = r * Math.sin(lat);
          if ((this.radius_g - v_x) * v_x - v_y * v_y - v_z * v_z * this.radius_p_inv2 < 0) {
            p2.x = Number.NaN;
            p2.y = Number.NaN;
            return p2;
          }
          tmp = this.radius_g - v_x;
          if (this.flip_axis) {
            p2.x = this.radius_g_1 * Math.atan(v_y / hypot(v_z, tmp));
            p2.y = this.radius_g_1 * Math.atan(v_z / tmp);
          } else {
            p2.x = this.radius_g_1 * Math.atan(v_y / tmp);
            p2.y = this.radius_g_1 * Math.atan(v_z / hypot(v_y, tmp));
          }
        } else if (this.shape === "sphere") {
          tmp = Math.cos(lat);
          v_x = Math.cos(lon) * tmp;
          v_y = Math.sin(lon) * tmp;
          v_z = Math.sin(lat);
          tmp = this.radius_g - v_x;
          if (this.flip_axis) {
            p2.x = this.radius_g_1 * Math.atan(v_y / hypot(v_z, tmp));
            p2.y = this.radius_g_1 * Math.atan(v_z / tmp);
          } else {
            p2.x = this.radius_g_1 * Math.atan(v_y / tmp);
            p2.y = this.radius_g_1 * Math.atan(v_z / hypot(v_y, tmp));
          }
        }
        p2.x = p2.x * this.a;
        p2.y = p2.y * this.a;
        return p2;
      }
      function inverse$3(p2) {
        var v_x = -1;
        var v_y = 0;
        var v_z = 0;
        var a, b, det, k;
        p2.x = p2.x / this.a;
        p2.y = p2.y / this.a;
        if (this.shape === "ellipse") {
          if (this.flip_axis) {
            v_z = Math.tan(p2.y / this.radius_g_1);
            v_y = Math.tan(p2.x / this.radius_g_1) * hypot(1, v_z);
          } else {
            v_y = Math.tan(p2.x / this.radius_g_1);
            v_z = Math.tan(p2.y / this.radius_g_1) * hypot(1, v_y);
          }
          var v_zp = v_z / this.radius_p;
          a = v_y * v_y + v_zp * v_zp + v_x * v_x;
          b = 2 * this.radius_g * v_x;
          det = b * b - 4 * a * this.C;
          if (det < 0) {
            p2.x = Number.NaN;
            p2.y = Number.NaN;
            return p2;
          }
          k = (-b - Math.sqrt(det)) / (2 * a);
          v_x = this.radius_g + k * v_x;
          v_y *= k;
          v_z *= k;
          p2.x = Math.atan2(v_y, v_x);
          p2.y = Math.atan(v_z * Math.cos(p2.x) / v_x);
          p2.y = Math.atan(this.radius_p_inv2 * Math.tan(p2.y));
        } else if (this.shape === "sphere") {
          if (this.flip_axis) {
            v_z = Math.tan(p2.y / this.radius_g_1);
            v_y = Math.tan(p2.x / this.radius_g_1) * Math.sqrt(1 + v_z * v_z);
          } else {
            v_y = Math.tan(p2.x / this.radius_g_1);
            v_z = Math.tan(p2.y / this.radius_g_1) * Math.sqrt(1 + v_y * v_y);
          }
          a = v_y * v_y + v_z * v_z + v_x * v_x;
          b = 2 * this.radius_g * v_x;
          det = b * b - 4 * a * this.C;
          if (det < 0) {
            p2.x = Number.NaN;
            p2.y = Number.NaN;
            return p2;
          }
          k = (-b - Math.sqrt(det)) / (2 * a);
          v_x = this.radius_g + k * v_x;
          v_y *= k;
          v_z *= k;
          p2.x = Math.atan2(v_y, v_x);
          p2.y = Math.atan(v_z * Math.cos(p2.x) / v_x);
        }
        p2.x = p2.x + this.long0;
        return p2;
      }
      var names$4 = ["Geostationary Satellite View", "Geostationary_Satellite", "geos"];
      var geos = {
        init: init$4,
        forward: forward$3,
        inverse: inverse$3,
        names: names$4
      };
      var A1 = 1.340264, A22 = -0.081106, A3 = 893e-6, A4 = 3796e-6, M = Math.sqrt(3) / 2;
      function init$3() {
        if (this.es !== 0) {
          this.apa = authset(this.es);
          this.qp = qsfnz(this.e, 1);
          this.rqda = Math.sqrt(0.5 * this.qp);
        }
      }
      function forward$2(p2) {
        var lam = adjust_lon(p2.x - this.long0, this.over);
        var phi = p2.y;
        var sinphi = Math.sin(phi);
        if (this.es !== 0) {
          sinphi = qsfnz(this.e, sinphi) / this.qp;
        }
        var paramLat = Math.asin(M * sinphi), paramLatSq = paramLat * paramLat, paramLatPow6 = paramLatSq * paramLatSq * paramLatSq;
        p2.x = lam * Math.cos(paramLat) / (M * (A1 + 3 * A22 * paramLatSq + paramLatPow6 * (7 * A3 + 9 * A4 * paramLatSq)));
        p2.y = paramLat * (A1 + A22 * paramLatSq + paramLatPow6 * (A3 + A4 * paramLatSq));
        if (this.es !== 0) {
          p2.x *= this.rqda;
          p2.y *= this.rqda;
        }
        p2.x = this.a * p2.x + this.x0;
        p2.y = this.a * p2.y + this.y0;
        return p2;
      }
      function inverse$2(p2) {
        p2.x = (p2.x - this.x0) / this.a;
        p2.y = (p2.y - this.y0) / this.a;
        if (this.es !== 0) {
          p2.x /= this.rqda;
          p2.y /= this.rqda;
        }
        var EPS = 1e-9, NITER = 12, paramLat = p2.y, paramLatSq, paramLatPow6, fy, fpy, dlat, i2;
        for (i2 = 0; i2 < NITER; ++i2) {
          paramLatSq = paramLat * paramLat;
          paramLatPow6 = paramLatSq * paramLatSq * paramLatSq;
          fy = paramLat * (A1 + A22 * paramLatSq + paramLatPow6 * (A3 + A4 * paramLatSq)) - p2.y;
          fpy = A1 + 3 * A22 * paramLatSq + paramLatPow6 * (7 * A3 + 9 * A4 * paramLatSq);
          paramLat -= dlat = fy / fpy;
          if (Math.abs(dlat) < EPS) {
            break;
          }
        }
        if (Math.abs(paramLat) > Math.PI / 3) {
          paramLat = sign(paramLat) * Math.PI / 3;
        }
        paramLatSq = paramLat * paramLat;
        paramLatPow6 = paramLatSq * paramLatSq * paramLatSq;
        p2.x = M * p2.x * (A1 + 3 * A22 * paramLatSq + paramLatPow6 * (7 * A3 + 9 * A4 * paramLatSq)) / Math.cos(paramLat);
        if (!this.over && Math.abs(p2.x) > Math.PI) {
          p2.x = sign(p2.x) * Math.PI;
        }
        p2.y = Math.asin(Math.sin(paramLat) / M);
        if (this.es !== 0) {
          p2.y = authlat(p2.y, this.apa);
        }
        p2.x = adjust_lon(p2.x + this.long0, this.over);
        return p2;
      }
      var names$3 = ["eqearth", "Equal Earth", "Equal_Earth"];
      var eqearth = {
        init: init$3,
        forward: forward$2,
        inverse: inverse$2,
        names: names$3
      };
      var EPS10 = 1e-10;
      function init$2() {
        var c2;
        this.phi1 = this.lat1;
        if (Math.abs(this.phi1) < EPS10) {
          throw new Error();
        }
        if (this.es) {
          this.en = pj_enfn(this.es);
          this.m1 = pj_mlfn(
            this.phi1,
            this.am1 = Math.sin(this.phi1),
            c2 = Math.cos(this.phi1),
            this.en
          );
          this.am1 = c2 / (Math.sqrt(1 - this.es * this.am1 * this.am1) * this.am1);
          this.inverse = e_inv;
          this.forward = e_fwd;
        } else {
          if (Math.abs(this.phi1) + EPS10 >= HALF_PI) {
            this.cphi1 = 0;
          } else {
            this.cphi1 = 1 / Math.tan(this.phi1);
          }
          this.inverse = s_inv;
          this.forward = s_fwd;
        }
      }
      function e_fwd(p2) {
        var lam = adjust_lon(p2.x - (this.long0 || 0), this.over);
        var phi = p2.y;
        var rh, E, c2;
        rh = this.am1 + this.m1 - pj_mlfn(phi, E = Math.sin(phi), c2 = Math.cos(phi), this.en);
        E = c2 * lam / (rh * Math.sqrt(1 - this.es * E * E));
        p2.x = rh * Math.sin(E);
        p2.y = this.am1 - rh * Math.cos(E);
        p2.x = this.a * p2.x + (this.x0 || 0);
        p2.y = this.a * p2.y + (this.y0 || 0);
        return p2;
      }
      function e_inv(p2) {
        p2.x = (p2.x - (this.x0 || 0)) / this.a;
        p2.y = (p2.y - (this.y0 || 0)) / this.a;
        var s, rh, lam, phi;
        rh = hypot(p2.x, p2.y = this.am1 - p2.y);
        phi = pj_inv_mlfn(this.am1 + this.m1 - rh, this.es, this.en);
        if ((s = Math.abs(phi)) < HALF_PI) {
          s = Math.sin(phi);
          lam = rh * Math.atan2(p2.x, p2.y) * Math.sqrt(1 - this.es * s * s) / Math.cos(phi);
        } else if (Math.abs(s - HALF_PI) <= EPS10) {
          lam = 0;
        } else {
          throw new Error();
        }
        p2.x = adjust_lon(lam + (this.long0 || 0), this.over);
        p2.y = adjust_lat(phi);
        return p2;
      }
      function s_fwd(p2) {
        var lam = adjust_lon(p2.x - (this.long0 || 0), this.over);
        var phi = p2.y;
        var E, rh;
        rh = this.cphi1 + this.phi1 - phi;
        if (Math.abs(rh) > EPS10) {
          p2.x = rh * Math.sin(E = lam * Math.cos(phi) / rh);
          p2.y = this.cphi1 - rh * Math.cos(E);
        } else {
          p2.x = p2.y = 0;
        }
        p2.x = this.a * p2.x + (this.x0 || 0);
        p2.y = this.a * p2.y + (this.y0 || 0);
        return p2;
      }
      function s_inv(p2) {
        p2.x = (p2.x - (this.x0 || 0)) / this.a;
        p2.y = (p2.y - (this.y0 || 0)) / this.a;
        var lam, phi;
        var rh = hypot(p2.x, p2.y = this.cphi1 - p2.y);
        phi = this.cphi1 + this.phi1 - rh;
        if (Math.abs(phi) > HALF_PI) {
          throw new Error();
        }
        if (Math.abs(Math.abs(phi) - HALF_PI) <= EPS10) {
          lam = 0;
        } else {
          lam = rh * Math.atan2(p2.x, p2.y) / Math.cos(phi);
        }
        p2.x = adjust_lon(lam + (this.long0 || 0), this.over);
        p2.y = adjust_lat(phi);
        return p2;
      }
      var names$2 = ["bonne", "Bonne (Werner lat_1=90)"];
      var bonne = {
        init: init$2,
        names: names$2
      };
      const projectionType = {
        OBLIQUE: {
          forward: forwardOblique,
          inverse: inverseOblique
        },
        TRANSVERSE: {
          forward: forwardTransverse,
          inverse: inverseTransverse
        }
      };
      const paramSets = {
        ROTATE: {
          o_alpha: "oAlpha",
          o_lon_c: "oLongC",
          o_lat_c: "oLatC"
        },
        NEW_POLE: {
          o_lat_p: "oLatP",
          o_lon_p: "oLongP"
        },
        NEW_EQUATOR: {
          o_lon_1: "oLong1",
          o_lat_1: "oLat1",
          o_lon_2: "oLong2",
          o_lat_2: "oLat2"
        }
      };
      function init$1() {
        this.title = this.title || "General Oblique Transformation";
        this.isIdentity = names$B.includes(this.o_proj);
        if (!this.o_proj) {
          throw new Error("Missing parameter: o_proj");
        }
        if (this.o_proj === `ob_tran`) {
          throw new Error("Invalid value for o_proj: " + this.o_proj);
        }
        const newProjStr = this.projStr.replace("+proj=ob_tran", "").replace("+o_proj=", "+proj=").trim();
        const oProj = Projection(newProjStr);
        if (!oProj) {
          throw new Error("Invalid parameter: o_proj. Unknown projection " + this.o_proj);
        }
        oProj.long0 = 0;
        this.obliqueProjection = oProj;
        let matchedSet;
        const paramSetsKeys = Object.keys(paramSets);
        const parseParam = (name2) => {
          if (typeof this[name2] === `undefined`) {
            return void 0;
          }
          const val = parseFloat(this[name2]) * D2R$1;
          if (isNaN(val)) {
            throw new Error("Invalid value for " + name2 + ": " + this[name2]);
          }
          return val;
        };
        for (let i2 = 0; i2 < paramSetsKeys.length; i2++) {
          const setKey = paramSetsKeys[i2];
          const set = paramSets[setKey];
          const params2 = Object.entries(set);
          const setHasParams = params2.some(
            ([p2]) => typeof this[p2] !== "undefined"
          );
          if (!setHasParams) {
            continue;
          }
          matchedSet = set;
          for (let ii = 0; ii < params2.length; ii++) {
            const [inputParam, param] = params2[ii];
            const val = parseParam(inputParam);
            if (typeof val === "undefined") {
              throw new Error("Missing parameter: " + inputParam + ".");
            }
            this[param] = val;
          }
          break;
        }
        if (!matchedSet) {
          throw new Error("No valid parameters provided for ob_tran projection.");
        }
        const { lamp, phip } = createRotation(this, matchedSet);
        this.lamp = lamp;
        if (Math.abs(phip) > EPSLN) {
          this.cphip = Math.cos(phip);
          this.sphip = Math.sin(phip);
          this.projectionType = projectionType.OBLIQUE;
        } else {
          this.projectionType = projectionType.TRANSVERSE;
        }
      }
      function forward$1(p2) {
        return this.projectionType.forward(this, p2);
      }
      function inverse$1(p2) {
        return this.projectionType.inverse(this, p2);
      }
      function createRotation(params2, how) {
        let phip, lamp;
        if (how === paramSets.ROTATE) {
          let lamc = params2.oLongC;
          let phic = params2.oLatC;
          let alpha = params2.oAlpha;
          if (Math.abs(Math.abs(phic) - HALF_PI) <= EPSLN) {
            throw new Error("Invalid value for o_lat_c: " + params2.o_lat_c + " should be < 90\xB0");
          }
          lamp = lamc + Math.atan2(-1 * Math.cos(alpha), -1 * Math.sin(alpha) * Math.sin(phic));
          phip = Math.asin(Math.cos(phic) * Math.sin(alpha));
        } else if (how === paramSets.NEW_POLE) {
          lamp = params2.oLongP;
          phip = params2.oLatP;
        } else {
          let lam1 = params2.oLong1;
          let phi1 = params2.oLat1;
          let lam2 = params2.oLong2;
          let phi2 = params2.oLat2;
          let con = Math.abs(phi1);
          if (Math.abs(phi1) > HALF_PI - EPSLN) {
            throw new Error("Invalid value for o_lat_1: " + params2.o_lat_1 + " should be < 90\xB0");
          }
          if (Math.abs(phi2) > HALF_PI - EPSLN) {
            throw new Error("Invalid value for o_lat_2: " + params2.o_lat_2 + " should be < 90\xB0");
          }
          if (Math.abs(phi1 - phi2) < EPSLN) {
            throw new Error("Invalid value for o_lat_1 and o_lat_2: o_lat_1 should be different from o_lat_2");
          }
          if (con < EPSLN) {
            throw new Error("Invalid value for o_lat_1: o_lat_1 should be different from zero");
          }
          lamp = Math.atan2(
            Math.cos(phi1) * Math.sin(phi2) * Math.cos(lam1) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(lam2),
            Math.sin(phi1) * Math.cos(phi2) * Math.sin(lam2) - Math.cos(phi1) * Math.sin(phi2) * Math.sin(lam1)
          );
          phip = Math.atan(-1 * Math.cos(lamp - lam1) / Math.tan(phi1));
        }
        return { lamp, phip };
      }
      function forwardOblique(self2, lp) {
        let { x: lam, y: phi } = lp;
        lam = adjust_lon(lam - self2.long0, self2.over);
        const coslam = Math.cos(lam);
        const sinphi = Math.sin(phi);
        const cosphi = Math.cos(phi);
        lp.x = adjust_lon(
          Math.atan2(
            cosphi * Math.sin(lam),
            self2.sphip * cosphi * coslam + self2.cphip * sinphi
          ) + self2.lamp
        );
        lp.y = Math.asin(
          self2.sphip * sinphi - self2.cphip * cosphi * coslam
        );
        const result = self2.obliqueProjection.forward(lp);
        if (self2.isIdentity) {
          result.x *= R2D;
          result.y *= R2D;
        }
        return result;
      }
      function forwardTransverse(self2, lp) {
        let { x: lam, y: phi } = lp;
        lam = adjust_lon(lam - self2.long0, self2.over);
        const cosphi = Math.cos(phi);
        const coslam = Math.cos(lam);
        lp.x = adjust_lon(
          Math.atan2(
            cosphi * Math.sin(lam),
            Math.sin(phi)
          ) + self2.lamp
        );
        lp.y = Math.asin(-1 * cosphi * coslam);
        const result = self2.obliqueProjection.forward(lp);
        if (self2.isIdentity) {
          result.x *= R2D;
          result.y *= R2D;
        }
        return result;
      }
      function inverseOblique(self2, lp) {
        if (self2.isIdentity) {
          lp.x *= D2R$1;
          lp.y *= D2R$1;
        }
        const innerLp = self2.obliqueProjection.inverse(lp);
        if (!innerLp) {
          return null;
        }
        let { x: lam, y: phi } = innerLp;
        if (lam < Number.MAX_VALUE) {
          lam -= self2.lamp;
          const coslam = Math.cos(lam);
          const sinphi = Math.sin(phi);
          const cosphi = Math.cos(phi);
          lp.x = Math.atan2(
            cosphi * Math.sin(lam),
            self2.sphip * cosphi * coslam - self2.cphip * sinphi
          );
          lp.y = Math.asin(
            self2.sphip * sinphi + self2.cphip * cosphi * coslam
          );
        }
        lp.x = adjust_lon(lp.x + self2.long0);
        return lp;
      }
      function inverseTransverse(self2, lp) {
        if (self2.isIdentity) {
          lp.x *= D2R$1;
          lp.y *= D2R$1;
        }
        const innerLp = self2.obliqueProjection.inverse(lp);
        if (!innerLp) {
          return null;
        }
        let { x: lam, y: phi } = innerLp;
        if (lam < Number.MAX_VALUE) {
          const cosphi = Math.cos(phi);
          lam -= self2.lamp;
          lp.x = Math.atan2(
            cosphi * Math.sin(lam),
            -1 * Math.sin(phi)
          );
          lp.y = Math.asin(
            cosphi * Math.cos(lam)
          );
        }
        lp.x = adjust_lon(lp.x + self2.long0);
        return lp;
      }
      var names$1 = ["General Oblique Transformation", "General_Oblique_Transformation", "ob_tran"];
      var ob_tran = {
        init: init$1,
        forward: forward$1,
        inverse: inverse$1,
        names: names$1
      };
      function init() {
        this.h = this.h || 0;
        var h0 = this.h / this.a;
        var sinphi0 = Math.sin(this.lat0);
        var nu0 = 1 / Math.sqrt(1 - this.es * sinphi0 * sinphi0);
        this.A = 1 + h0 / nu0;
        this.rho0 = (1 - this.es) / Math.pow(1 - this.es * sinphi0 * sinphi0, 1.5);
        this.B = Math.tan(this.lat0) / (2 * this.rho0 * nu0);
        this.C = 1 + h0;
        this.D = this.rho0 * (1 + h0 / (1 - this.es));
      }
      function forward(p2) {
        var lam = adjust_lon(p2.x - this.long0, this.over);
        var phi = p2.y;
        var sinphi = Math.sin(phi);
        var nu = 1 / Math.sqrt(1 - this.es * sinphi * sinphi);
        var lamNuCosphi = lam * nu * Math.cos(phi);
        var sinphim = Math.sin(0.5 * (phi + this.lat0));
        var rhom = (1 - this.es) / Math.pow(1 - this.es * sinphim * sinphim, 1.5);
        var g = 1 + this.h / (this.a * rhom);
        p2.x = this.a * this.A * lamNuCosphi + this.x0;
        p2.y = this.a * g * this.rho0 * (phi - this.lat0 + this.B * lamNuCosphi * lamNuCosphi) + this.y0;
        return p2;
      }
      function inverse(p2) {
        var x = (p2.x - this.x0) / this.a;
        var y = (p2.y - this.y0) / this.a;
        var phi = this.lat0 + y / this.D - this.B * (x / this.C) * (x / this.C);
        var sinphi = Math.sin(phi);
        var nu = 1 / Math.sqrt(1 - this.es * sinphi * sinphi);
        var lam = x / (this.C * nu * Math.cos(phi));
        p2.x = adjust_lon(lam + this.long0, this.over);
        p2.y = phi;
        return p2;
      }
      var names = ["Colombia Urban", "IGAC_Plano_Cartesiano", "col_urban"];
      var col_urban = {
        init,
        forward,
        inverse,
        names
      };
      function includedProjections(proj44) {
        proj44.Proj.projections.add(tmerc);
        proj44.Proj.projections.add(tmerc_approx);
        proj44.Proj.projections.add(etmerc);
        proj44.Proj.projections.add(utm);
        proj44.Proj.projections.add(sterea);
        proj44.Proj.projections.add(stere);
        proj44.Proj.projections.add(somerc);
        proj44.Proj.projections.add(omerc);
        proj44.Proj.projections.add(lcc);
        proj44.Proj.projections.add(krovak);
        proj44.Proj.projections.add(cass);
        proj44.Proj.projections.add(laea);
        proj44.Proj.projections.add(aea);
        proj44.Proj.projections.add(gnom);
        proj44.Proj.projections.add(cea);
        proj44.Proj.projections.add(labrd);
        proj44.Proj.projections.add(eqc);
        proj44.Proj.projections.add(poly);
        proj44.Proj.projections.add(nzmg);
        proj44.Proj.projections.add(mill);
        proj44.Proj.projections.add(sinu);
        proj44.Proj.projections.add(eck6);
        proj44.Proj.projections.add(moll);
        proj44.Proj.projections.add(eqdc);
        proj44.Proj.projections.add(vandg);
        proj44.Proj.projections.add(aeqd);
        proj44.Proj.projections.add(ortho);
        proj44.Proj.projections.add(qsc);
        proj44.Proj.projections.add(robin);
        proj44.Proj.projections.add(geocent);
        proj44.Proj.projections.add(tpers);
        proj44.Proj.projections.add(geos);
        proj44.Proj.projections.add(eqearth);
        proj44.Proj.projections.add(bonne);
        proj44.Proj.projections.add(ob_tran);
        proj44.Proj.projections.add(col_urban);
      }
      const proj43 = Object.assign(proj4$1, {
        defaultDatum: "WGS84",
        Proj: Projection,
        WGS84: new Projection("WGS84"),
        Point,
        toPoint: common,
        defs,
        nadgrid,
        transform,
        mgrs,
        version: "2.23.0"
      });
      includedProjections(proj43);
      return proj43;
    }));
  }
});

// node_modules/wellknown/index.js
var require_wellknown = __commonJS({
  "node_modules/wellknown/index.js"(exports, module) {
    module.exports = parse;
    module.exports.parse = parse;
    module.exports.stringify = stringify;
    var numberRegexp = /[-+]?([0-9]*\.[0-9]+|[0-9]+)([eE][-+]?[0-9]+)?/;
    var tuples = new RegExp("^" + numberRegexp.source + "(\\s" + numberRegexp.source + "){1,}");
    function parse(input) {
      var parts = input.split(";");
      var _ = parts.pop();
      var srid = (parts.shift() || "").split("=").pop();
      var i = 0;
      function $2(re) {
        var match = _.substring(i).match(re);
        if (!match) return null;
        else {
          i += match[0].length;
          return match[0];
        }
      }
      function crs(obj) {
        if (obj && srid.match(/\d+/)) {
          obj.crs = {
            type: "name",
            properties: {
              name: "urn:ogc:def:crs:EPSG::" + srid
            }
          };
        }
        return obj;
      }
      function white() {
        $2(/^\s*/);
      }
      function multicoords() {
        white();
        var depth = 0;
        var rings = [];
        var stack = [rings];
        var pointer = rings;
        var elem;
        while (elem = $2(/^(\()/) || $2(/^(\))/) || $2(/^(,)/) || $2(tuples)) {
          if (elem === "(") {
            stack.push(pointer);
            pointer = [];
            stack[stack.length - 1].push(pointer);
            depth++;
          } else if (elem === ")") {
            if (pointer.length === 0) return null;
            pointer = stack.pop();
            if (!pointer) return null;
            depth--;
            if (depth === 0) break;
          } else if (elem === ",") {
            pointer = [];
            stack[stack.length - 1].push(pointer);
          } else if (!elem.split(/\s/g).some(isNaN)) {
            Array.prototype.push.apply(pointer, elem.split(/\s/g).map(parseFloat));
          } else {
            return null;
          }
          white();
        }
        if (depth !== 0) return null;
        return rings;
      }
      function coords() {
        var list = [];
        var item;
        var pt;
        while (pt = $2(tuples) || $2(/^(,)/)) {
          if (pt === ",") {
            list.push(item);
            item = [];
          } else if (!pt.split(/\s/g).some(isNaN)) {
            if (!item) item = [];
            Array.prototype.push.apply(item, pt.split(/\s/g).map(parseFloat));
          }
          white();
        }
        if (item) list.push(item);
        else return null;
        return list.length ? list : null;
      }
      function point() {
        if (!$2(/^(point(\sz)?)/i)) return null;
        white();
        if (!$2(/^(\()/)) return null;
        var c2 = coords();
        if (!c2) return null;
        white();
        if (!$2(/^(\))/)) return null;
        return {
          type: "Point",
          coordinates: c2[0]
        };
      }
      function multipoint() {
        if (!$2(/^(multipoint)/i)) return null;
        white();
        var newCoordsFormat = _.substring(_.indexOf("(") + 1, _.length - 1).replace(/\(/g, "").replace(/\)/g, "");
        _ = "MULTIPOINT (" + newCoordsFormat + ")";
        var c2 = multicoords();
        if (!c2) return null;
        white();
        return {
          type: "MultiPoint",
          coordinates: c2
        };
      }
      function multilinestring() {
        if (!$2(/^(multilinestring)/i)) return null;
        white();
        var c2 = multicoords();
        if (!c2) return null;
        white();
        return {
          type: "MultiLineString",
          coordinates: c2
        };
      }
      function linestring() {
        if (!$2(/^(linestring(\sz)?)/i)) return null;
        white();
        if (!$2(/^(\()/)) return null;
        var c2 = coords();
        if (!c2) return null;
        if (!$2(/^(\))/)) return null;
        return {
          type: "LineString",
          coordinates: c2
        };
      }
      function polygon() {
        if (!$2(/^(polygon(\sz)?)/i)) return null;
        white();
        var c2 = multicoords();
        if (!c2) return null;
        return {
          type: "Polygon",
          coordinates: c2
        };
      }
      function multipolygon() {
        if (!$2(/^(multipolygon)/i)) return null;
        white();
        var c2 = multicoords();
        if (!c2) return null;
        return {
          type: "MultiPolygon",
          coordinates: c2
        };
      }
      function geometrycollection() {
        var geometries = [];
        var geometry;
        if (!$2(/^(geometrycollection)/i)) return null;
        white();
        if (!$2(/^(\()/)) return null;
        while (geometry = root()) {
          geometries.push(geometry);
          white();
          $2(/^(,)/);
          white();
        }
        if (!$2(/^(\))/)) return null;
        return {
          type: "GeometryCollection",
          geometries
        };
      }
      function root() {
        return point() || linestring() || polygon() || multipoint() || multilinestring() || multipolygon() || geometrycollection();
      }
      return crs(root());
    }
    function stringify(gj) {
      if (gj.type === "Feature") {
        gj = gj.geometry;
      }
      function pairWKT(c2) {
        return c2.join(" ");
      }
      function ringWKT(r) {
        return r.map(pairWKT).join(", ");
      }
      function ringsWKT(r) {
        return r.map(ringWKT).map(wrapParens).join(", ");
      }
      function multiRingsWKT(r) {
        return r.map(ringsWKT).map(wrapParens).join(", ");
      }
      function wrapParens(s) {
        return "(" + s + ")";
      }
      switch (gj.type) {
        case "Point":
          return "POINT (" + pairWKT(gj.coordinates) + ")";
        case "LineString":
          return "LINESTRING (" + ringWKT(gj.coordinates) + ")";
        case "Polygon":
          return "POLYGON (" + ringsWKT(gj.coordinates) + ")";
        case "MultiPoint":
          return "MULTIPOINT (" + ringWKT(gj.coordinates) + ")";
        case "MultiPolygon":
          return "MULTIPOLYGON (" + multiRingsWKT(gj.coordinates) + ")";
        case "MultiLineString":
          return "MULTILINESTRING (" + ringsWKT(gj.coordinates) + ")";
        case "GeometryCollection":
          return "GEOMETRYCOLLECTION (" + gj.geometries.map(stringify).join(", ") + ")";
        default:
          throw new Error("stringify requires a valid GeoJSON Feature or geometry object as input");
      }
    }
  }
});

// node_modules/@xmldom/xmldom/lib/conventions.js
var require_conventions = __commonJS({
  "node_modules/@xmldom/xmldom/lib/conventions.js"(exports) {
    "use strict";
    function find(list, predicate, ac) {
      if (ac === void 0) {
        ac = Array.prototype;
      }
      if (list && typeof ac.find === "function") {
        return ac.find.call(list, predicate);
      }
      for (var i = 0; i < list.length; i++) {
        if (hasOwn(list, i)) {
          var item = list[i];
          if (predicate.call(void 0, item, i, list)) {
            return item;
          }
        }
      }
    }
    function freeze(object, oc) {
      if (oc === void 0) {
        oc = Object;
      }
      if (oc && typeof oc.getOwnPropertyDescriptors === "function") {
        object = oc.create(null, oc.getOwnPropertyDescriptors(object));
      }
      return oc && typeof oc.freeze === "function" ? oc.freeze(object) : object;
    }
    function hasOwn(object, key) {
      return Object.prototype.hasOwnProperty.call(object, key);
    }
    function assign(target, source) {
      if (target === null || typeof target !== "object") {
        throw new TypeError("target is not an object");
      }
      for (var key in source) {
        if (hasOwn(source, key)) {
          target[key] = source[key];
        }
      }
      return target;
    }
    var HTML_BOOLEAN_ATTRIBUTES = freeze({
      allowfullscreen: true,
      async: true,
      autofocus: true,
      autoplay: true,
      checked: true,
      controls: true,
      default: true,
      defer: true,
      disabled: true,
      formnovalidate: true,
      hidden: true,
      ismap: true,
      itemscope: true,
      loop: true,
      multiple: true,
      muted: true,
      nomodule: true,
      novalidate: true,
      open: true,
      playsinline: true,
      readonly: true,
      required: true,
      reversed: true,
      selected: true
    });
    function isHTMLBooleanAttribute(name2) {
      return hasOwn(HTML_BOOLEAN_ATTRIBUTES, name2.toLowerCase());
    }
    var HTML_VOID_ELEMENTS = freeze({
      area: true,
      base: true,
      br: true,
      col: true,
      embed: true,
      hr: true,
      img: true,
      input: true,
      link: true,
      meta: true,
      param: true,
      source: true,
      track: true,
      wbr: true
    });
    function isHTMLVoidElement(tagName) {
      return hasOwn(HTML_VOID_ELEMENTS, tagName.toLowerCase());
    }
    var HTML_RAW_TEXT_ELEMENTS = freeze({
      script: false,
      style: false,
      textarea: true,
      title: true
    });
    function isHTMLRawTextElement(tagName) {
      var key = tagName.toLowerCase();
      return hasOwn(HTML_RAW_TEXT_ELEMENTS, key) && !HTML_RAW_TEXT_ELEMENTS[key];
    }
    function isHTMLEscapableRawTextElement(tagName) {
      var key = tagName.toLowerCase();
      return hasOwn(HTML_RAW_TEXT_ELEMENTS, key) && HTML_RAW_TEXT_ELEMENTS[key];
    }
    function isHTMLMimeType(mimeType) {
      return mimeType === MIME_TYPE.HTML;
    }
    function hasDefaultHTMLNamespace(mimeType) {
      return isHTMLMimeType(mimeType) || mimeType === MIME_TYPE.XML_XHTML_APPLICATION;
    }
    var MIME_TYPE = freeze({
      /**
       * `text/html`, the only mime type that triggers treating an XML document as HTML.
       *
       * @see https://www.iana.org/assignments/media-types/text/html IANA MimeType registration
       * @see https://en.wikipedia.org/wiki/HTML Wikipedia
       * @see https://developer.mozilla.org/en-US/docs/Web/API/DOMParser/parseFromString MDN
       * @see https://html.spec.whatwg.org/multipage/dynamic-markup-insertion.html#dom-domparser-parsefromstring
       *      WHATWG HTML Spec
       */
      HTML: "text/html",
      /**
       * `application/xml`, the standard mime type for XML documents.
       *
       * @see https://www.iana.org/assignments/media-types/application/xml IANA MimeType
       *      registration
       * @see https://tools.ietf.org/html/rfc7303#section-9.1 RFC 7303
       * @see https://en.wikipedia.org/wiki/XML_and_MIME Wikipedia
       */
      XML_APPLICATION: "application/xml",
      /**
       * `text/xml`, an alias for `application/xml`.
       *
       * @see https://tools.ietf.org/html/rfc7303#section-9.2 RFC 7303
       * @see https://www.iana.org/assignments/media-types/text/xml IANA MimeType registration
       * @see https://en.wikipedia.org/wiki/XML_and_MIME Wikipedia
       */
      XML_TEXT: "text/xml",
      /**
       * `application/xhtml+xml`, indicates an XML document that has the default HTML namespace,
       * but is parsed as an XML document.
       *
       * @see https://www.iana.org/assignments/media-types/application/xhtml+xml IANA MimeType
       *      registration
       * @see https://dom.spec.whatwg.org/#dom-domimplementation-createdocument WHATWG DOM Spec
       * @see https://en.wikipedia.org/wiki/XHTML Wikipedia
       */
      XML_XHTML_APPLICATION: "application/xhtml+xml",
      /**
       * `image/svg+xml`,
       *
       * @see https://www.iana.org/assignments/media-types/image/svg+xml IANA MimeType registration
       * @see https://www.w3.org/TR/SVG11/ W3C SVG 1.1
       * @see https://en.wikipedia.org/wiki/Scalable_Vector_Graphics Wikipedia
       */
      XML_SVG_IMAGE: "image/svg+xml"
    });
    var _MIME_TYPES = Object.keys(MIME_TYPE).map(function(key) {
      return MIME_TYPE[key];
    });
    function isValidMimeType(mimeType) {
      return _MIME_TYPES.indexOf(mimeType) > -1;
    }
    var NAMESPACE = freeze({
      /**
       * The XHTML namespace.
       *
       * @see http://www.w3.org/1999/xhtml
       */
      HTML: "http://www.w3.org/1999/xhtml",
      /**
       * The SVG namespace.
       *
       * @see http://www.w3.org/2000/svg
       */
      SVG: "http://www.w3.org/2000/svg",
      /**
       * The `xml:` namespace.
       *
       * @see http://www.w3.org/XML/1998/namespace
       */
      XML: "http://www.w3.org/XML/1998/namespace",
      /**
       * The `xmlns:` namespace.
       *
       * @see https://www.w3.org/2000/xmlns/
       */
      XMLNS: "http://www.w3.org/2000/xmlns/"
    });
    exports.assign = assign;
    exports.find = find;
    exports.freeze = freeze;
    exports.HTML_BOOLEAN_ATTRIBUTES = HTML_BOOLEAN_ATTRIBUTES;
    exports.HTML_RAW_TEXT_ELEMENTS = HTML_RAW_TEXT_ELEMENTS;
    exports.HTML_VOID_ELEMENTS = HTML_VOID_ELEMENTS;
    exports.hasDefaultHTMLNamespace = hasDefaultHTMLNamespace;
    exports.hasOwn = hasOwn;
    exports.isHTMLBooleanAttribute = isHTMLBooleanAttribute;
    exports.isHTMLRawTextElement = isHTMLRawTextElement;
    exports.isHTMLEscapableRawTextElement = isHTMLEscapableRawTextElement;
    exports.isHTMLMimeType = isHTMLMimeType;
    exports.isHTMLVoidElement = isHTMLVoidElement;
    exports.isValidMimeType = isValidMimeType;
    exports.MIME_TYPE = MIME_TYPE;
    exports.NAMESPACE = NAMESPACE;
  }
});

// node_modules/@xmldom/xmldom/lib/errors.js
var require_errors = __commonJS({
  "node_modules/@xmldom/xmldom/lib/errors.js"(exports) {
    "use strict";
    var conventions = require_conventions();
    function extendError(constructor, writableName) {
      constructor.prototype = Object.create(Error.prototype, {
        constructor: { value: constructor },
        name: { value: constructor.name, enumerable: true, writable: writableName }
      });
    }
    var DOMExceptionName = conventions.freeze({
      /**
       * the default value as defined by the spec
       */
      Error: "Error",
      /**
       * @deprecated
       * Use RangeError instead.
       */
      IndexSizeError: "IndexSizeError",
      /**
       * @deprecated
       * Just to match the related static code, not part of the spec.
       */
      DomstringSizeError: "DomstringSizeError",
      HierarchyRequestError: "HierarchyRequestError",
      WrongDocumentError: "WrongDocumentError",
      InvalidCharacterError: "InvalidCharacterError",
      /**
       * @deprecated
       * Just to match the related static code, not part of the spec.
       */
      NoDataAllowedError: "NoDataAllowedError",
      NoModificationAllowedError: "NoModificationAllowedError",
      NotFoundError: "NotFoundError",
      NotSupportedError: "NotSupportedError",
      InUseAttributeError: "InUseAttributeError",
      InvalidStateError: "InvalidStateError",
      SyntaxError: "SyntaxError",
      InvalidModificationError: "InvalidModificationError",
      NamespaceError: "NamespaceError",
      /**
       * @deprecated
       * Use TypeError for invalid arguments,
       * "NotSupportedError" DOMException for unsupported operations,
       * and "NotAllowedError" DOMException for denied requests instead.
       */
      InvalidAccessError: "InvalidAccessError",
      /**
       * @deprecated
       * Just to match the related static code, not part of the spec.
       */
      ValidationError: "ValidationError",
      /**
       * @deprecated
       * Use TypeError instead.
       */
      TypeMismatchError: "TypeMismatchError",
      SecurityError: "SecurityError",
      NetworkError: "NetworkError",
      AbortError: "AbortError",
      /**
       * @deprecated
       * Just to match the related static code, not part of the spec.
       */
      URLMismatchError: "URLMismatchError",
      QuotaExceededError: "QuotaExceededError",
      TimeoutError: "TimeoutError",
      InvalidNodeTypeError: "InvalidNodeTypeError",
      DataCloneError: "DataCloneError",
      EncodingError: "EncodingError",
      NotReadableError: "NotReadableError",
      UnknownError: "UnknownError",
      ConstraintError: "ConstraintError",
      DataError: "DataError",
      TransactionInactiveError: "TransactionInactiveError",
      ReadOnlyError: "ReadOnlyError",
      VersionError: "VersionError",
      OperationError: "OperationError",
      NotAllowedError: "NotAllowedError",
      OptOutError: "OptOutError"
    });
    var DOMExceptionNames = Object.keys(DOMExceptionName);
    function isValidDomExceptionCode(value) {
      return typeof value === "number" && value >= 1 && value <= 25;
    }
    function endsWithError(value) {
      return typeof value === "string" && value.substring(value.length - DOMExceptionName.Error.length) === DOMExceptionName.Error;
    }
    function DOMException(messageOrCode, nameOrMessage) {
      if (isValidDomExceptionCode(messageOrCode)) {
        this.name = DOMExceptionNames[messageOrCode];
        this.message = nameOrMessage || "";
      } else {
        this.message = messageOrCode;
        this.name = endsWithError(nameOrMessage) ? nameOrMessage : DOMExceptionName.Error;
      }
      if (Error.captureStackTrace) Error.captureStackTrace(this, DOMException);
    }
    extendError(DOMException, true);
    Object.defineProperties(DOMException.prototype, {
      code: {
        enumerable: true,
        get: function() {
          var code = DOMExceptionNames.indexOf(this.name);
          if (isValidDomExceptionCode(code)) return code;
          return 0;
        }
      }
    });
    var ExceptionCode = {
      INDEX_SIZE_ERR: 1,
      DOMSTRING_SIZE_ERR: 2,
      HIERARCHY_REQUEST_ERR: 3,
      WRONG_DOCUMENT_ERR: 4,
      INVALID_CHARACTER_ERR: 5,
      NO_DATA_ALLOWED_ERR: 6,
      NO_MODIFICATION_ALLOWED_ERR: 7,
      NOT_FOUND_ERR: 8,
      NOT_SUPPORTED_ERR: 9,
      INUSE_ATTRIBUTE_ERR: 10,
      INVALID_STATE_ERR: 11,
      SYNTAX_ERR: 12,
      INVALID_MODIFICATION_ERR: 13,
      NAMESPACE_ERR: 14,
      INVALID_ACCESS_ERR: 15,
      VALIDATION_ERR: 16,
      TYPE_MISMATCH_ERR: 17,
      SECURITY_ERR: 18,
      NETWORK_ERR: 19,
      ABORT_ERR: 20,
      URL_MISMATCH_ERR: 21,
      QUOTA_EXCEEDED_ERR: 22,
      TIMEOUT_ERR: 23,
      INVALID_NODE_TYPE_ERR: 24,
      DATA_CLONE_ERR: 25
    };
    var entries = Object.entries(ExceptionCode);
    for (i = 0; i < entries.length; i++) {
      key = entries[i][0];
      DOMException[key] = entries[i][1];
    }
    var key;
    var i;
    function ParseError(message, locator, cause) {
      this.message = message;
      this.locator = locator;
      this.cause = cause;
      if (Error.captureStackTrace) Error.captureStackTrace(this, ParseError);
    }
    extendError(ParseError);
    exports.DOMException = DOMException;
    exports.DOMExceptionName = DOMExceptionName;
    exports.ExceptionCode = ExceptionCode;
    exports.ParseError = ParseError;
  }
});

// node_modules/@xmldom/xmldom/lib/grammar.js
var require_grammar = __commonJS({
  "node_modules/@xmldom/xmldom/lib/grammar.js"(exports) {
    "use strict";
    function detectUnicodeSupport(RegExpImpl) {
      try {
        if (typeof RegExpImpl !== "function") {
          RegExpImpl = RegExp;
        }
        var match = new RegExpImpl("\u{1D306}", "u").exec("\u{1D306}");
        return !!match && match[0].length === 2;
      } catch (error) {
      }
      return false;
    }
    var UNICODE_SUPPORT = detectUnicodeSupport();
    function chars(regexp) {
      if (regexp.source[0] !== "[") {
        throw new Error(regexp + " can not be used with chars");
      }
      return regexp.source.slice(1, regexp.source.lastIndexOf("]"));
    }
    function chars_without(regexp, search) {
      if (regexp.source[0] !== "[") {
        throw new Error("/" + regexp.source + "/ can not be used with chars_without");
      }
      if (!search || typeof search !== "string") {
        throw new Error(JSON.stringify(search) + " is not a valid search");
      }
      if (regexp.source.indexOf(search) === -1) {
        throw new Error('"' + search + '" is not is /' + regexp.source + "/");
      }
      if (search === "-" && regexp.source.indexOf(search) !== 1) {
        throw new Error('"' + search + '" is not at the first postion of /' + regexp.source + "/");
      }
      return new RegExp(regexp.source.replace(search, ""), UNICODE_SUPPORT ? "u" : "");
    }
    function reg(args) {
      var self2 = this;
      return new RegExp(
        Array.prototype.slice.call(arguments).map(function(part) {
          var isStr = typeof part === "string";
          if (isStr && self2 === void 0 && part === "|") {
            throw new Error("use regg instead of reg to wrap expressions with `|`!");
          }
          return isStr ? part : part.source;
        }).join(""),
        UNICODE_SUPPORT ? "u" : ""
      );
    }
    function regg(args) {
      if (arguments.length === 0) {
        throw new Error("no parameters provided");
      }
      return reg.apply(regg, ["(?:"].concat(Array.prototype.slice.call(arguments), [")"]));
    }
    var UNICODE_REPLACEMENT_CHARACTER = "\uFFFD";
    var Char = /[-\x09\x0A\x0D\x20-\x2C\x2E-\uD7FF\uE000-\uFFFD]/;
    if (UNICODE_SUPPORT) {
      Char = reg("[", chars(Char), "\\u{10000}-\\u{10FFFF}", "]");
    }
    var InvalidChar = new RegExp("[^" + chars(Char) + "]", UNICODE_SUPPORT ? "u" : "");
    var _SChar = /[\x20\x09\x0D\x0A]/;
    var SChar_s = chars(_SChar);
    var S = reg(_SChar, "+");
    var S_OPT = reg(_SChar, "*");
    var NameStartChar = /[:_a-zA-Z\xC0-\xD6\xD8-\xF6\xF8-\u02FF\u0370-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/;
    if (UNICODE_SUPPORT) {
      NameStartChar = reg("[", chars(NameStartChar), "\\u{10000}-\\u{10FFFF}", "]");
    }
    var NameStartChar_s = chars(NameStartChar);
    var NameChar = reg("[", NameStartChar_s, chars(/[-.0-9\xB7]/), chars(/[\u0300-\u036F\u203F-\u2040]/), "]");
    var Name = reg(NameStartChar, NameChar, "*");
    var Name_exact = reg("^", Name, "$");
    var Nmtoken = reg(NameChar, "+");
    var EntityRef = reg("&", Name, ";");
    var CharRef = regg(/&#[0-9]+;|&#x[0-9a-fA-F]+;/);
    var Reference = regg(EntityRef, "|", CharRef);
    var PEReference = reg("%", Name, ";");
    var EntityValue = regg(
      reg('"', regg(/[^%&"]/, "|", PEReference, "|", Reference), "*", '"'),
      "|",
      reg("'", regg(/[^%&']/, "|", PEReference, "|", Reference), "*", "'")
    );
    var AttValue = regg('"', regg(/[^<&"]/, "|", Reference), "*", '"', "|", "'", regg(/[^<&']/, "|", Reference), "*", "'");
    var NCNameStartChar = chars_without(NameStartChar, ":");
    var NCNameChar = chars_without(NameChar, ":");
    var NCName = reg(NCNameStartChar, NCNameChar, "*");
    var NCName_exact = reg("^", NCName, "$");
    var QName = reg(NCName, regg(":", NCName), "?");
    var QName_exact = reg("^", QName, "$");
    var QName_group = reg("(", QName, ")");
    var SystemLiteral = regg(/"[^"]*"|'[^']*'/);
    var PI2 = reg(/^<\?/, "(", Name, ")", regg(S, "(?!", _SChar, ")(", Char, "*?)"), "?", /\?>/);
    var PubidChar = /[\x20\x0D\x0Aa-zA-Z0-9-'()+,./:=?;!*#@$_%]/;
    var PubidLiteral = regg('"', PubidChar, '*"', "|", "'", chars_without(PubidChar, "'"), "*'");
    var COMMENT_START = "<!--";
    var COMMENT_END = "-->";
    var Comment = reg(COMMENT_START, regg(chars_without(Char, "-"), "|", reg("-", chars_without(Char, "-"))), "*", COMMENT_END);
    var PCDATA = "#PCDATA";
    var Mixed = regg(
      reg(/\(/, S_OPT, PCDATA, regg(S_OPT, /\|/, S_OPT, QName), "*", S_OPT, /\)\*/),
      "|",
      reg(/\(/, S_OPT, PCDATA, S_OPT, /\)/)
    );
    var _children_quantity = /[?*+]?/;
    var children2 = reg(
      /\([^>]+\)/,
      _children_quantity
      /*regg(choice, '|', seq), _children_quantity*/
    );
    var contentspec = regg("EMPTY", "|", "ANY", "|", Mixed, "|", children2);
    var ELEMENTDECL_START = "<!ELEMENT";
    var elementdecl = reg(ELEMENTDECL_START, S, regg(QName, "|", PEReference), S, regg(contentspec, "|", PEReference), S_OPT, ">");
    var NotationType = reg("NOTATION", S, /\(/, S_OPT, Name, regg(S_OPT, /\|/, S_OPT, Name), "*", S_OPT, /\)/);
    var Enumeration = reg(/\(/, S_OPT, Nmtoken, regg(S_OPT, /\|/, S_OPT, Nmtoken), "*", S_OPT, /\)/);
    var EnumeratedType = regg(NotationType, "|", Enumeration);
    var AttType = regg(/CDATA|ID|IDREF|IDREFS|ENTITY|ENTITIES|NMTOKEN|NMTOKENS/, "|", EnumeratedType);
    var DefaultDecl = regg(/#REQUIRED|#IMPLIED/, "|", regg(regg("#FIXED", S), "?", AttValue));
    var AttDef = regg(S, Name, S, AttType, S, DefaultDecl);
    var ATTLIST_DECL_START = "<!ATTLIST";
    var AttlistDecl = reg(ATTLIST_DECL_START, S, Name, AttDef, "*", S_OPT, ">");
    var ABOUT_LEGACY_COMPAT = "about:legacy-compat";
    var ABOUT_LEGACY_COMPAT_SystemLiteral = regg('"' + ABOUT_LEGACY_COMPAT + '"', "|", "'" + ABOUT_LEGACY_COMPAT + "'");
    var SYSTEM = "SYSTEM";
    var PUBLIC = "PUBLIC";
    var ExternalID = regg(regg(SYSTEM, S, SystemLiteral), "|", regg(PUBLIC, S, PubidLiteral, S, SystemLiteral));
    var ExternalID_match = reg(
      "^",
      regg(
        regg(SYSTEM, S, "(?<SystemLiteralOnly>", SystemLiteral, ")"),
        "|",
        regg(PUBLIC, S, "(?<PubidLiteral>", PubidLiteral, ")", S, "(?<SystemLiteral>", SystemLiteral, ")")
      )
    );
    var PubidLiteral_match = reg("^", PubidLiteral, "$");
    var SystemLiteral_match = reg("^", SystemLiteral, "$");
    var NDataDecl = regg(S, "NDATA", S, Name);
    var EntityDef = regg(EntityValue, "|", regg(ExternalID, NDataDecl, "?"));
    var ENTITY_DECL_START = "<!ENTITY";
    var GEDecl = reg(ENTITY_DECL_START, S, Name, S, EntityDef, S_OPT, ">");
    var PEDef = regg(EntityValue, "|", ExternalID);
    var PEDecl = reg(ENTITY_DECL_START, S, "%", S, Name, S, PEDef, S_OPT, ">");
    var EntityDecl = regg(GEDecl, "|", PEDecl);
    var PublicID = reg(PUBLIC, S, PubidLiteral);
    var NotationDecl = reg("<!NOTATION", S, Name, S, regg(ExternalID, "|", PublicID), S_OPT, ">");
    var Eq = reg(S_OPT, "=", S_OPT);
    var VersionNum = /1[.]\d+/;
    var VersionInfo = reg(S, "version", Eq, regg("'", VersionNum, "'", "|", '"', VersionNum, '"'));
    var EncName = /[A-Za-z][-A-Za-z0-9._]*/;
    var EncodingDecl = regg(S, "encoding", Eq, regg('"', EncName, '"', "|", "'", EncName, "'"));
    var SDDecl = regg(S, "standalone", Eq, regg("'", regg("yes", "|", "no"), "'", "|", '"', regg("yes", "|", "no"), '"'));
    var XMLDecl = reg(/^<\?xml/, VersionInfo, EncodingDecl, "?", SDDecl, "?", S_OPT, /\?>/);
    var DOCTYPE_DECL_START = "<!DOCTYPE";
    var CDATA_START = "<![CDATA[";
    var CDATA_END = "]]>";
    var CDStart = /<!\[CDATA\[/;
    var CDEnd = /\]\]>/;
    var CData = reg(Char, "*?", CDEnd);
    var CDSect = reg(CDStart, CData);
    exports.chars = chars;
    exports.chars_without = chars_without;
    exports.detectUnicodeSupport = detectUnicodeSupport;
    exports.reg = reg;
    exports.regg = regg;
    exports.ABOUT_LEGACY_COMPAT = ABOUT_LEGACY_COMPAT;
    exports.ABOUT_LEGACY_COMPAT_SystemLiteral = ABOUT_LEGACY_COMPAT_SystemLiteral;
    exports.AttlistDecl = AttlistDecl;
    exports.CDATA_START = CDATA_START;
    exports.CDATA_END = CDATA_END;
    exports.CDSect = CDSect;
    exports.Char = Char;
    exports.Comment = Comment;
    exports.COMMENT_START = COMMENT_START;
    exports.COMMENT_END = COMMENT_END;
    exports.DOCTYPE_DECL_START = DOCTYPE_DECL_START;
    exports.elementdecl = elementdecl;
    exports.EntityDecl = EntityDecl;
    exports.EntityValue = EntityValue;
    exports.ExternalID = ExternalID;
    exports.ExternalID_match = ExternalID_match;
    exports.Name = Name;
    exports.Name_exact = Name_exact;
    exports.NCName_exact = NCName_exact;
    exports.NotationDecl = NotationDecl;
    exports.Reference = Reference;
    exports.PEReference = PEReference;
    exports.PI = PI2;
    exports.PUBLIC = PUBLIC;
    exports.PubidLiteral = PubidLiteral;
    exports.PubidLiteral_match = PubidLiteral_match;
    exports.QName = QName;
    exports.QName_exact = QName_exact;
    exports.QName_group = QName_group;
    exports.S = S;
    exports.SChar_s = SChar_s;
    exports.S_OPT = S_OPT;
    exports.SYSTEM = SYSTEM;
    exports.SystemLiteral = SystemLiteral;
    exports.SystemLiteral_match = SystemLiteral_match;
    exports.InvalidChar = InvalidChar;
    exports.UNICODE_REPLACEMENT_CHARACTER = UNICODE_REPLACEMENT_CHARACTER;
    exports.UNICODE_SUPPORT = UNICODE_SUPPORT;
    exports.XMLDecl = XMLDecl;
  }
});

// node_modules/@xmldom/xmldom/lib/dom.js
var require_dom = __commonJS({
  "node_modules/@xmldom/xmldom/lib/dom.js"(exports) {
    "use strict";
    var conventions = require_conventions();
    var find = conventions.find;
    var hasDefaultHTMLNamespace = conventions.hasDefaultHTMLNamespace;
    var hasOwn = conventions.hasOwn;
    var isHTMLMimeType = conventions.isHTMLMimeType;
    var isHTMLRawTextElement = conventions.isHTMLRawTextElement;
    var isHTMLVoidElement = conventions.isHTMLVoidElement;
    var MIME_TYPE = conventions.MIME_TYPE;
    var NAMESPACE = conventions.NAMESPACE;
    var PDC = /* @__PURE__ */ Symbol();
    var errors = require_errors();
    var DOMException = errors.DOMException;
    var DOMExceptionName = errors.DOMExceptionName;
    var g = require_grammar();
    function checkSymbol(symbol) {
      if (symbol !== PDC) {
        throw new TypeError("Illegal constructor");
      }
    }
    function notEmptyString(input) {
      return input !== "";
    }
    function splitOnASCIIWhitespace(input) {
      return input ? input.split(/[\t\n\f\r ]+/).filter(notEmptyString) : [];
    }
    function orderedSetReducer(current, element) {
      if (!hasOwn(current, element)) {
        current[element] = true;
      }
      return current;
    }
    function toOrderedSet(input) {
      if (!input) return [];
      var list = splitOnASCIIWhitespace(input);
      return Object.keys(list.reduce(orderedSetReducer, {}));
    }
    function arrayIncludes(list) {
      return function(element) {
        return list && list.indexOf(element) !== -1;
      };
    }
    function validateQualifiedName(qualifiedName) {
      if (!g.QName_exact.test(qualifiedName)) {
        throw new DOMException(DOMException.INVALID_CHARACTER_ERR, 'invalid character in qualified name "' + qualifiedName + '"');
      }
    }
    function validateAndExtract(namespace, qualifiedName) {
      validateQualifiedName(qualifiedName);
      namespace = namespace || null;
      var prefix = null;
      var localName = qualifiedName;
      if (qualifiedName.indexOf(":") >= 0) {
        var splitResult = qualifiedName.split(":");
        prefix = splitResult[0];
        localName = splitResult[1];
      }
      if (prefix !== null && namespace === null) {
        throw new DOMException(DOMException.NAMESPACE_ERR, "prefix is non-null and namespace is null");
      }
      if (prefix === "xml" && namespace !== conventions.NAMESPACE.XML) {
        throw new DOMException(DOMException.NAMESPACE_ERR, 'prefix is "xml" and namespace is not the XML namespace');
      }
      if ((prefix === "xmlns" || qualifiedName === "xmlns") && namespace !== conventions.NAMESPACE.XMLNS) {
        throw new DOMException(
          DOMException.NAMESPACE_ERR,
          'either qualifiedName or prefix is "xmlns" and namespace is not the XMLNS namespace'
        );
      }
      if (namespace === conventions.NAMESPACE.XMLNS && prefix !== "xmlns" && qualifiedName !== "xmlns") {
        throw new DOMException(
          DOMException.NAMESPACE_ERR,
          'namespace is the XMLNS namespace and neither qualifiedName nor prefix is "xmlns"'
        );
      }
      return [namespace, prefix, localName];
    }
    function copy(src, dest) {
      for (var p2 in src) {
        if (hasOwn(src, p2)) {
          dest[p2] = src[p2];
        }
      }
    }
    function _extends(Class, Super) {
      var pt = Class.prototype;
      if (!(pt instanceof Super)) {
        let t = function() {
        };
        t.prototype = Super.prototype;
        t = new t();
        copy(pt, t);
        Class.prototype = pt = t;
      }
      if (pt.constructor != Class) {
        if (typeof Class != "function") {
          console.error("unknown Class:" + Class);
        }
        pt.constructor = Class;
      }
    }
    var NodeType = {};
    var ELEMENT_NODE = NodeType.ELEMENT_NODE = 1;
    var ATTRIBUTE_NODE = NodeType.ATTRIBUTE_NODE = 2;
    var TEXT_NODE = NodeType.TEXT_NODE = 3;
    var CDATA_SECTION_NODE = NodeType.CDATA_SECTION_NODE = 4;
    var ENTITY_REFERENCE_NODE = NodeType.ENTITY_REFERENCE_NODE = 5;
    var ENTITY_NODE = NodeType.ENTITY_NODE = 6;
    var PROCESSING_INSTRUCTION_NODE = NodeType.PROCESSING_INSTRUCTION_NODE = 7;
    var COMMENT_NODE = NodeType.COMMENT_NODE = 8;
    var DOCUMENT_NODE = NodeType.DOCUMENT_NODE = 9;
    var DOCUMENT_TYPE_NODE = NodeType.DOCUMENT_TYPE_NODE = 10;
    var DOCUMENT_FRAGMENT_NODE = NodeType.DOCUMENT_FRAGMENT_NODE = 11;
    var NOTATION_NODE = NodeType.NOTATION_NODE = 12;
    var DocumentPosition = conventions.freeze({
      DOCUMENT_POSITION_DISCONNECTED: 1,
      DOCUMENT_POSITION_PRECEDING: 2,
      DOCUMENT_POSITION_FOLLOWING: 4,
      DOCUMENT_POSITION_CONTAINS: 8,
      DOCUMENT_POSITION_CONTAINED_BY: 16,
      DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC: 32
    });
    function commonAncestor(a, b) {
      if (b.length < a.length) return commonAncestor(b, a);
      var c2 = null;
      for (var n in a) {
        if (a[n] !== b[n]) return c2;
        c2 = a[n];
      }
      return c2;
    }
    function docGUID(doc) {
      if (!doc.guid) doc.guid = Math.random();
      return doc.guid;
    }
    function NodeList() {
    }
    NodeList.prototype = {
      /**
       * The number of nodes in the list. The range of valid child node indices is 0 to length-1
       * inclusive.
       *
       * @type {number}
       */
      length: 0,
      /**
       * Returns the item at `index`. If index is greater than or equal to the number of nodes in
       * the list, this returns null.
       *
       * @param index
       * Unsigned long Index into the collection.
       * @returns {Node | null}
       * The node at position `index` in the NodeList,
       * or null if that is not a valid index.
       */
      item: function(index) {
        return index >= 0 && index < this.length ? this[index] : null;
      },
      /**
       * Returns a string representation of the NodeList.
       *
       * Accepts the same `options` object as `XMLSerializer.prototype.serializeToString`
       * (`requireWellFormed`, `splitCDATASections`, `nodeFilter`). Passing a function is treated as
       * a legacy `nodeFilter` for backward compatibility.
       *
       * @param {Object | function} [options]
       * @param {boolean} [options.requireWellFormed=false]
       * @param {boolean} [options.splitCDATASections=true]
       * @param {function} [options.nodeFilter]
       * @returns {string}
       */
      toString: function(options) {
        var opts;
        if (typeof options === "function") {
          opts = { requireWellFormed: false, splitCDATASections: true, nodeFilter: options };
        } else if (!!options) {
          opts = {
            requireWellFormed: !!options.requireWellFormed,
            splitCDATASections: options.splitCDATASections !== false,
            nodeFilter: options.nodeFilter || null
          };
        } else {
          opts = { requireWellFormed: false, splitCDATASections: true, nodeFilter: null };
        }
        for (var buf = [], i = 0; i < this.length; i++) {
          serializeToString(this[i], buf, null, opts);
        }
        return buf.join("");
      },
      /**
       * Filters the NodeList based on a predicate.
       *
       * @param {function(Node): boolean} predicate
       * - A predicate function to filter the NodeList.
       * @returns {Node[]}
       * An array of nodes that satisfy the predicate.
       * @private
       */
      filter: function(predicate) {
        return Array.prototype.filter.call(this, predicate);
      },
      /**
       * Returns the first index at which a given node can be found in the NodeList, or -1 if it is
       * not present.
       *
       * @param {Node} item
       * - The Node item to locate in the NodeList.
       * @returns {number}
       * The first index of the node in the NodeList; -1 if not found.
       * @private
       */
      indexOf: function(item) {
        return Array.prototype.indexOf.call(this, item);
      }
    };
    NodeList.prototype[Symbol.iterator] = function() {
      var me = this;
      var index = 0;
      return {
        next: function() {
          if (index < me.length) {
            return {
              value: me[index++],
              done: false
            };
          } else {
            return {
              done: true
            };
          }
        },
        return: function() {
          return {
            done: true
          };
        }
      };
    };
    function LiveNodeList(node, refresh) {
      this._node = node;
      this._refresh = refresh;
      _updateLiveList(this);
    }
    function _updateLiveList(list) {
      var inc = list._node._inc || list._node.ownerDocument._inc;
      if (list._inc !== inc) {
        var ls = list._refresh(list._node);
        __set__(list, "length", ls.length);
        if (!list.$$length || ls.length < list.$$length) {
          for (var i = ls.length; i in list; i++) {
            if (hasOwn(list, i)) {
              delete list[i];
            }
          }
        }
        copy(ls, list);
        list._inc = inc;
      }
    }
    LiveNodeList.prototype.item = function(i) {
      _updateLiveList(this);
      return this[i] || null;
    };
    _extends(LiveNodeList, NodeList);
    function NamedNodeMap() {
      this._nsIndex = /* @__PURE__ */ Object.create(null);
      this._noNsIndex = /* @__PURE__ */ Object.create(null);
    }
    function _findNodeIndex(list, node) {
      var i = 0;
      while (i < list.length) {
        if (list[i] === node) {
          return i;
        }
        i++;
      }
    }
    function _nnmBucket(map, namespaceURI, create) {
      if (!namespaceURI) {
        return map._noNsIndex;
      }
      var bucket = map._nsIndex[namespaceURI];
      if (!bucket && create) {
        bucket = map._nsIndex[namespaceURI] = /* @__PURE__ */ Object.create(null);
      }
      return bucket;
    }
    function _nnmIndexFind(map, namespaceURI, localName) {
      var bucket = _nnmBucket(map, namespaceURI, false);
      var found = bucket && bucket[localName];
      return found ? found : null;
    }
    function _nnmIndexAdd(map, attr) {
      _nnmBucket(map, attr.namespaceURI, true)[attr.localName] = attr;
    }
    function _nnmIndexRemove(map, attr) {
      var bucket = _nnmBucket(map, attr.namespaceURI, false);
      if (bucket) {
        delete bucket[attr.localName];
      }
    }
    function _addNamedNode(el, list, newAttr, oldAttr) {
      if (oldAttr) {
        list[_findNodeIndex(list, oldAttr)] = newAttr;
      } else {
        list[list.length] = newAttr;
        list.length++;
      }
      _nnmIndexAdd(list, newAttr);
      if (el) {
        newAttr.ownerElement = el;
        var doc = el.ownerDocument;
        if (doc) {
          oldAttr && _onRemoveAttribute(doc, el, oldAttr);
          _onAddAttribute(doc, el, newAttr);
        }
      }
    }
    function _removeNamedNode(el, list, attr) {
      var i = _findNodeIndex(list, attr);
      if (i >= 0) {
        var lastIndex = list.length - 1;
        while (i <= lastIndex) {
          list[i] = list[++i];
        }
        list.length = lastIndex;
        _nnmIndexRemove(list, attr);
        if (el) {
          var doc = el.ownerDocument;
          if (doc) {
            _onRemoveAttribute(doc, el, attr);
          }
          attr.ownerElement = null;
        }
      }
    }
    NamedNodeMap.prototype = {
      length: 0,
      item: NodeList.prototype.item,
      /**
       * Get an attribute by name. Note: Name is in lower case in case of HTML namespace and
       * document.
       *
       * @param {string} localName
       * The local name of the attribute.
       * @returns {Attr | null}
       * The attribute with the given local name, or null if no such attribute exists.
       * @see https://dom.spec.whatwg.org/#concept-element-attributes-get-by-name
       */
      getNamedItem: function(localName) {
        if (this._ownerElement && this._ownerElement._isInHTMLDocumentAndNamespace()) {
          localName = localName.toLowerCase();
        }
        var i = 0;
        while (i < this.length) {
          var attr = this[i];
          if (attr.nodeName === localName) {
            return attr;
          }
          i++;
        }
        return null;
      },
      /**
       * Set an attribute.
       *
       * @param {Attr} attr
       * The attribute to set.
       * @returns {Attr | null}
       * The old attribute with the same local name and namespace URI as the new one, or null if no
       * such attribute exists.
       * @throws {DOMException}
       * With code:
       * - {@link INUSE_ATTRIBUTE_ERR} - If the attribute is already an attribute of another
       * element.
       * @see https://dom.spec.whatwg.org/#concept-element-attributes-set
       */
      setNamedItem: function(attr) {
        var el = attr.ownerElement;
        if (el && el !== this._ownerElement) {
          throw new DOMException(DOMException.INUSE_ATTRIBUTE_ERR);
        }
        var oldAttr = _nnmIndexFind(this, attr.namespaceURI, attr.localName);
        if (oldAttr === attr) {
          return attr;
        }
        _addNamedNode(this._ownerElement, this, attr, oldAttr);
        return oldAttr;
      },
      /**
       * Set an attribute, replacing an existing attribute with the same local name and namespace
       * URI if one exists.
       *
       * @param {Attr} attr
       * The attribute to set.
       * @returns {Attr | null}
       * The old attribute with the same local name and namespace URI as the new one, or null if no
       * such attribute exists.
       * @throws {DOMException}
       * Throws a DOMException with the name "InUseAttributeError" if the attribute is already an
       * attribute of another element.
       * @see https://dom.spec.whatwg.org/#concept-element-attributes-set
       */
      setNamedItemNS: function(attr) {
        return this.setNamedItem(attr);
      },
      /**
       * Removes an attribute specified by the local name.
       *
       * @param {string} localName
       * The local name of the attribute to be removed.
       * @returns {Attr}
       * The attribute node that was removed.
       * @throws {DOMException}
       * With code:
       * - {@link DOMException.NOT_FOUND_ERR} if no attribute with the given name is found.
       * @see https://dom.spec.whatwg.org/#dom-namednodemap-removenameditem
       * @see https://dom.spec.whatwg.org/#concept-element-attributes-remove-by-name
       */
      removeNamedItem: function(localName) {
        var attr = this.getNamedItem(localName);
        if (!attr) {
          throw new DOMException(DOMException.NOT_FOUND_ERR, localName);
        }
        _removeNamedNode(this._ownerElement, this, attr);
        return attr;
      },
      /**
       * Removes an attribute specified by the namespace and local name.
       *
       * @param {string | null} namespaceURI
       * The namespace URI of the attribute to be removed.
       * @param {string} localName
       * The local name of the attribute to be removed.
       * @returns {Attr}
       * The attribute node that was removed.
       * @throws {DOMException}
       * With code:
       * - {@link DOMException.NOT_FOUND_ERR} if no attribute with the given namespace URI and local
       * name is found.
       * @see https://dom.spec.whatwg.org/#dom-namednodemap-removenameditemns
       * @see https://dom.spec.whatwg.org/#concept-element-attributes-remove-by-namespace
       */
      removeNamedItemNS: function(namespaceURI, localName) {
        var attr = this.getNamedItemNS(namespaceURI, localName);
        if (!attr) {
          throw new DOMException(DOMException.NOT_FOUND_ERR, namespaceURI ? namespaceURI + " : " + localName : localName);
        }
        _removeNamedNode(this._ownerElement, this, attr);
        return attr;
      },
      /**
       * Get an attribute by namespace and local name.
       *
       * @param {string | null} namespaceURI
       * The namespace URI of the attribute.
       * @param {string} localName
       * The local name of the attribute.
       * @returns {Attr | null}
       * The attribute with the given namespace URI and local name, or null if no such attribute
       * exists.
       * @see https://dom.spec.whatwg.org/#concept-element-attributes-get-by-namespace
       */
      getNamedItemNS: function(namespaceURI, localName) {
        if (!namespaceURI) {
          namespaceURI = null;
        }
        var i = 0;
        while (i < this.length) {
          var node = this[i];
          if (node.localName === localName && node.namespaceURI === namespaceURI) {
            return node;
          }
          i++;
        }
        return null;
      }
    };
    NamedNodeMap.prototype[Symbol.iterator] = function() {
      var me = this;
      var index = 0;
      return {
        next: function() {
          if (index < me.length) {
            return {
              value: me[index++],
              done: false
            };
          } else {
            return {
              done: true
            };
          }
        },
        return: function() {
          return {
            done: true
          };
        }
      };
    };
    function DOMImplementation() {
    }
    DOMImplementation.prototype = {
      /**
       * Test if the DOM implementation implements a specific feature and version, as specified in
       * {@link https://www.w3.org/TR/DOM-Level-3-Core/core.html#DOMFeatures DOM Features}.
       *
       * The DOMImplementation.hasFeature() method returns a Boolean flag indicating if a given
       * feature is supported. The different implementations fairly diverged in what kind of
       * features were reported. The latest version of the spec settled to force this method to
       * always return true, where the functionality was accurate and in use.
       *
       * @deprecated
       * It is deprecated and modern browsers return true in all cases.
       * @function DOMImplementation#hasFeature
       * @param {string} feature
       * The name of the feature to test.
       * @param {string} [version]
       * This is the version number of the feature to test.
       * @returns {boolean}
       * Always returns true.
       * @see https://developer.mozilla.org/en-US/docs/Web/API/DOMImplementation/hasFeature MDN
       * @see https://www.w3.org/TR/REC-DOM-Level-1/level-one-core.html#ID-5CED94D7 DOM Level 1 Core
       * @see https://dom.spec.whatwg.org/#dom-domimplementation-hasfeature DOM Living Standard
       * @see https://www.w3.org/TR/DOM-Level-3-Core/core.html#ID-5CED94D7 DOM Level 3 Core
       */
      hasFeature: function(feature, version) {
        return true;
      },
      /**
       * Creates a DOM Document object of the specified type with its document element. Note that
       * based on the {@link DocumentType}
       * given to create the document, the implementation may instantiate specialized
       * {@link Document} objects that support additional features than the "Core", such as "HTML"
       * {@link https://www.w3.org/TR/DOM-Level-3-Core/references.html#DOM2HTML DOM Level 2 HTML}.
       * On the other hand, setting the {@link DocumentType} after the document was created makes
       * this very unlikely to happen. Alternatively, specialized {@link Document} creation methods,
       * such as createHTMLDocument
       * {@link https://www.w3.org/TR/DOM-Level-3-Core/references.html#DOM2HTML DOM Level 2 HTML},
       * can be used to obtain specific types of {@link Document} objects.
       *
       * __It behaves slightly different from the description in the living standard__:
       * - There is no interface/class `XMLDocument`, it returns a `Document`
       * instance (with it's `type` set to `'xml'`).
       * - `encoding`, `mode`, `origin`, `url` fields are currently not declared.
       *
       * @function DOMImplementation.createDocument
       * @param {string | null} namespaceURI
       * The
       * {@link https://www.w3.org/TR/DOM-Level-3-Core/glossary.html#dt-namespaceURI namespace URI}
       * of the document element to create or null.
       * @param {string | null} qualifiedName
       * The
       * {@link https://www.w3.org/TR/DOM-Level-3-Core/glossary.html#dt-qualifiedname qualified name}
       * of the document element to be created or null.
       * @param {DocumentType | null} [doctype=null]
       * The type of document to be created or null. When doctype is not null, its
       * {@link Node#ownerDocument} attribute is set to the document being created. Default is
       * `null`
       * @returns {Document}
       * A new {@link Document} object with its document element. If the NamespaceURI,
       * qualifiedName, and doctype are null, the returned {@link Document} is empty with no
       * document element.
       * @throws {DOMException}
       * With code:
       *
       * - `INVALID_CHARACTER_ERR`: Raised if the specified qualified name is not an XML name
       * according to {@link https://www.w3.org/TR/DOM-Level-3-Core/references.html#XML XML 1.0}.
       * - `NAMESPACE_ERR`: Raised if the qualifiedName is malformed, if the qualifiedName has a
       * prefix and the namespaceURI is null, or if the qualifiedName is null and the namespaceURI
       * is different from null, or if the qualifiedName has a prefix that is "xml" and the
       * namespaceURI is different from "{@link http://www.w3.org/XML/1998/namespace}"
       * {@link https://www.w3.org/TR/DOM-Level-3-Core/references.html#Namespaces XML Namespaces},
       * or if the DOM implementation does not support the "XML" feature but a non-null namespace
       * URI was provided, since namespaces were defined by XML.
       * - `WRONG_DOCUMENT_ERR`: Raised if doctype has already been used with a different document
       * or was created from a different implementation.
       * - `NOT_SUPPORTED_ERR`: May be raised if the implementation does not support the feature
       * "XML" and the language exposed through the Document does not support XML Namespaces (such
       * as {@link https://www.w3.org/TR/DOM-Level-3-Core/references.html#HTML40 HTML 4.01}).
       * @since DOM Level 2.
       * @see {@link #createHTMLDocument}
       * @see https://developer.mozilla.org/en-US/docs/Web/API/DOMImplementation/createDocument MDN
       * @see https://dom.spec.whatwg.org/#dom-domimplementation-createdocument DOM Living Standard
       * @see https://www.w3.org/TR/DOM-Level-3-Core/core.html#Level-2-Core-DOM-createDocument DOM
       *      Level 3 Core
       * @see https://www.w3.org/TR/DOM-Level-2-Core/core.html#Level-2-Core-DOM-createDocument DOM
       *      Level 2 Core (initial)
       */
      createDocument: function(namespaceURI, qualifiedName, doctype) {
        var contentType = MIME_TYPE.XML_APPLICATION;
        if (namespaceURI === NAMESPACE.HTML) {
          contentType = MIME_TYPE.XML_XHTML_APPLICATION;
        } else if (namespaceURI === NAMESPACE.SVG) {
          contentType = MIME_TYPE.XML_SVG_IMAGE;
        }
        var doc = new Document(PDC, { contentType });
        doc.implementation = this;
        doc.childNodes = new NodeList();
        doc.doctype = doctype || null;
        if (doctype) {
          doc.appendChild(doctype);
        }
        if (qualifiedName) {
          var root = doc.createElementNS(namespaceURI, qualifiedName);
          doc.appendChild(root);
        }
        return doc;
      },
      /**
       * Creates an empty DocumentType node. Entity declarations and notations are not made
       * available. Entity reference expansions and default attribute additions do not occur.
       *
       * **This behavior is slightly different from the one in the specs**:
       * - `encoding`, `mode`, `origin`, `url` fields are currently not declared.
       * - `publicId` and `systemId` contain the raw data including any possible quotes,
       *   so they can always be serialized back to the original value
       * - `internalSubset` contains the raw string between `[` and `]` if present,
       *   but is not parsed or validated in any form.
       *
       * @function DOMImplementation#createDocumentType
       * @param {string} qualifiedName
       * The {@link https://www.w3.org/TR/DOM-Level-3-Core/glossary.html#dt-qualifiedname qualified
       * name} of the document type to be created.
       * @param {string} [publicId]
       * The external subset public identifier. Stored verbatim including surrounding quotes.
       * When serialized with `requireWellFormed: true`, the serializer throws `InvalidStateError`
       * if the value is non-empty and does not match the XML `PubidLiteral` production
       * (W3C DOM Parsing §3.2.1.3; XML 1.0 production [12]). Creation-time validation is not
       * enforced — deferred to a future breaking release.
       * @param {string} [systemId]
       * The external subset system identifier. Stored verbatim including surrounding quotes.
       * When serialized with `requireWellFormed: true`, the serializer throws `InvalidStateError`
       * if the value is non-empty and does not match the XML `SystemLiteral` production
       * (W3C DOM Parsing §3.2.1.3; XML 1.0 production [11]). Creation-time validation is not
       * enforced — deferred to a future breaking release.
       * @param {string} [internalSubset]
       * The internal subset or an empty string if it is not present. Stored verbatim.
       * When serialized with `requireWellFormed: true`, the serializer throws `InvalidStateError`
       * if the value contains `"]>"`. Creation-time validation is not enforced.
       * @returns {DocumentType}
       * A new {@link DocumentType} node with {@link Node#ownerDocument} set to null.
       * @throws {DOMException}
       * With code:
       *
       * - `INVALID_CHARACTER_ERR`: Raised if the specified qualified name is not an XML name
       * according to {@link https://www.w3.org/TR/DOM-Level-3-Core/references.html#XML XML 1.0}.
       * - `NAMESPACE_ERR`: Raised if the qualifiedName is malformed.
       * - `NOT_SUPPORTED_ERR`: May be raised if the implementation does not support the feature
       * "XML" and the language exposed through the Document does not support XML Namespaces (such
       * as {@link https://www.w3.org/TR/DOM-Level-3-Core/references.html#HTML40 HTML 4.01}).
       * @since DOM Level 2.
       * @see https://developer.mozilla.org/en-US/docs/Web/API/DOMImplementation/createDocumentType
       *      MDN
       * @see https://dom.spec.whatwg.org/#dom-domimplementation-createdocumenttype DOM Living
       *      Standard
       * @see https://www.w3.org/TR/DOM-Level-3-Core/core.html#Level-3-Core-DOM-createDocType DOM
       *      Level 3 Core
       * @see https://www.w3.org/TR/DOM-Level-2-Core/core.html#Level-2-Core-DOM-createDocType DOM
       *      Level 2 Core
       * @see https://github.com/xmldom/xmldom/blob/master/CHANGELOG.md#050
       * @see https://www.w3.org/TR/DOM-Level-2-Core/#core-ID-Core-DocType-internalSubset
       * @prettierignore
       */
      createDocumentType: function(qualifiedName, publicId, systemId, internalSubset) {
        validateQualifiedName(qualifiedName);
        var node = new DocumentType(PDC);
        node.name = qualifiedName;
        node.nodeName = qualifiedName;
        node.publicId = publicId || "";
        node.systemId = systemId || "";
        node.internalSubset = internalSubset || "";
        node.childNodes = new NodeList();
        return node;
      },
      /**
       * Returns an HTML document, that might already have a basic DOM structure.
       *
       * __It behaves slightly different from the description in the living standard__:
       * - If the first argument is `false` no initial nodes are added (steps 3-7 in the specs are
       * omitted)
       * - `encoding`, `mode`, `origin`, `url` fields are currently not declared.
       *
       * @param {string | false} [title]
       * A string containing the title to give the new HTML document.
       * @returns {Document}
       * The HTML document.
       * @since WHATWG Living Standard.
       * @see {@link #createDocument}
       * @see https://dom.spec.whatwg.org/#dom-domimplementation-createhtmldocument
       * @see https://dom.spec.whatwg.org/#html-document
       */
      createHTMLDocument: function(title) {
        var doc = new Document(PDC, { contentType: MIME_TYPE.HTML });
        doc.implementation = this;
        doc.childNodes = new NodeList();
        if (title !== false) {
          doc.doctype = this.createDocumentType("html");
          doc.doctype.ownerDocument = doc;
          doc.appendChild(doc.doctype);
          var htmlNode = doc.createElement("html");
          doc.appendChild(htmlNode);
          var headNode = doc.createElement("head");
          htmlNode.appendChild(headNode);
          if (typeof title === "string") {
            var titleNode = doc.createElement("title");
            titleNode.appendChild(doc.createTextNode(title));
            headNode.appendChild(titleNode);
          }
          htmlNode.appendChild(doc.createElement("body"));
        }
        return doc;
      }
    };
    function Node(symbol) {
      checkSymbol(symbol);
    }
    Node.prototype = {
      /**
       * The first child of this node.
       *
       * @type {Node | null}
       */
      firstChild: null,
      /**
       * The last child of this node.
       *
       * @type {Node | null}
       */
      lastChild: null,
      /**
       * The previous sibling of this node.
       *
       * @type {Node | null}
       */
      previousSibling: null,
      /**
       * The next sibling of this node.
       *
       * @type {Node | null}
       */
      nextSibling: null,
      /**
       * The parent node of this node.
       *
       * @type {Node | null}
       */
      parentNode: null,
      /**
       * The parent element of this node.
       *
       * @type {Element | null}
       */
      get parentElement() {
        return this.parentNode && this.parentNode.nodeType === this.ELEMENT_NODE ? this.parentNode : null;
      },
      /**
       * The child nodes of this node.
       *
       * @type {NodeList}
       */
      childNodes: null,
      /**
       * The document object associated with this node.
       *
       * @type {Document | null}
       */
      ownerDocument: null,
      /**
       * The value of this node.
       *
       * @type {string | null}
       */
      nodeValue: null,
      /**
       * The namespace URI of this node.
       *
       * @type {string | null}
       */
      namespaceURI: null,
      /**
       * The prefix of the namespace for this node.
       *
       * @type {string | null}
       */
      prefix: null,
      /**
       * The local part of the qualified name of this node.
       *
       * @type {string | null}
       */
      localName: null,
      /**
       * The baseURI is currently always `about:blank`,
       * since that's what happens when you create a document from scratch.
       *
       * @type {'about:blank'}
       */
      baseURI: "about:blank",
      /**
       * Is true if this node is part of a document.
       *
       * @type {boolean}
       */
      get isConnected() {
        var rootNode = this.getRootNode();
        return rootNode && rootNode.nodeType === rootNode.DOCUMENT_NODE;
      },
      /**
       * Checks whether `other` is an inclusive descendant of this node.
       *
       * @param {Node | null | undefined} other
       * The node to check.
       * @returns {boolean}
       * True if `other` is an inclusive descendant of this node; false otherwise.
       * @see https://dom.spec.whatwg.org/#dom-node-contains
       */
      contains: function(other) {
        if (!other) return false;
        var parent = other;
        do {
          if (this === parent) return true;
          parent = parent.parentNode;
        } while (parent);
        return false;
      },
      /**
       * @typedef GetRootNodeOptions
       * @property {boolean} [composed=false]
       */
      /**
       * Searches for the root node of this node.
       *
       * **This behavior is slightly different from the in the specs**:
       * - ignores `options.composed`, since `ShadowRoot`s are unsupported, always returns root.
       *
       * @param {GetRootNodeOptions} [options]
       * @returns {Node}
       * Root node.
       * @see https://dom.spec.whatwg.org/#dom-node-getrootnode
       * @see https://dom.spec.whatwg.org/#concept-shadow-including-root
       */
      getRootNode: function(options) {
        var parent = this;
        do {
          if (!parent.parentNode) {
            return parent;
          }
          parent = parent.parentNode;
        } while (parent);
      },
      /**
       * Checks whether the given node is equal to this node.
       *
       * Two nodes are equal when they have the same type, defining characteristics (for the type),
       * and the same childNodes. The comparison is iterative to avoid stack overflows on
       * deeply-nested trees. Attribute nodes of each Element pair are also pushed onto the stack
       * and compared the same way.
       *
       * @param {Node} [otherNode]
       * @returns {boolean}
       * @see https://dom.spec.whatwg.org/#concept-node-equals
       * @see ../docs/walk-dom.md.
       */
      isEqualNode: function(otherNode) {
        if (!otherNode) return false;
        var stack = [{ node: this, other: otherNode }];
        while (stack.length > 0) {
          var pair = stack.pop();
          var node = pair.node;
          var other = pair.other;
          if (node.nodeType !== other.nodeType) return false;
          switch (node.nodeType) {
            case node.DOCUMENT_TYPE_NODE:
              if (node.name !== other.name) return false;
              if (node.publicId !== other.publicId) return false;
              if (node.systemId !== other.systemId) return false;
              break;
            case node.ELEMENT_NODE:
              if (node.namespaceURI !== other.namespaceURI) return false;
              if (node.prefix !== other.prefix) return false;
              if (node.localName !== other.localName) return false;
              if (node.attributes.length !== other.attributes.length) return false;
              for (var i = 0; i < node.attributes.length; i++) {
                var attr = node.attributes.item(i);
                var otherAttr = other.getAttributeNodeNS(attr.namespaceURI, attr.localName);
                if (!otherAttr) return false;
                stack.push({ node: attr, other: otherAttr });
              }
              break;
            case node.ATTRIBUTE_NODE:
              if (node.namespaceURI !== other.namespaceURI) return false;
              if (node.localName !== other.localName) return false;
              if (node.value !== other.value) return false;
              break;
            case node.PROCESSING_INSTRUCTION_NODE:
              if (node.target !== other.target || node.data !== other.data) return false;
              break;
            case node.TEXT_NODE:
            case node.CDATA_SECTION_NODE:
            case node.COMMENT_NODE:
              if (node.data !== other.data) return false;
              break;
          }
          if (node.childNodes.length !== other.childNodes.length) return false;
          for (var i = node.childNodes.length - 1; i >= 0; i--) {
            stack.push({ node: node.childNodes[i], other: other.childNodes[i] });
          }
        }
        return true;
      },
      /**
       * Checks whether or not the given node is this node.
       *
       * @param {Node} [otherNode]
       */
      isSameNode: function(otherNode) {
        return this === otherNode;
      },
      /**
       * Inserts a node before a reference node as a child of this node.
       *
       * @param {Node} newChild
       * The new child node to be inserted.
       * @param {Node | null} refChild
       * The reference node before which newChild will be inserted.
       * @returns {Node}
       * The new child node successfully inserted.
       * @throws {DOMException}
       * Throws a DOMException if inserting the node would result in a DOM tree that is not
       * well-formed, or if `child` is provided but is not a child of `parent`.
       * See {@link _insertBefore} for more details.
       * @since Modified in DOM L2
       */
      insertBefore: function(newChild, refChild) {
        return _insertBefore(this, newChild, refChild);
      },
      /**
       * Replaces an old child node with a new child node within this node.
       *
       * @param {Node} newChild
       * The new node that is to replace the old node.
       * If it already exists in the DOM, it is removed from its original position.
       * @param {Node} oldChild
       * The existing child node to be replaced.
       * @returns {Node}
       * Returns the replaced child node.
       * @throws {DOMException}
       * Throws a DOMException if replacing the node would result in a DOM tree that is not
       * well-formed, or if `oldChild` is not a child of `this`.
       * This can also occur if the pre-replacement validity assertion fails.
       * See {@link _insertBefore}, {@link Node.removeChild}, and
       * {@link assertPreReplacementValidityInDocument} for more details.
       * @see https://dom.spec.whatwg.org/#concept-node-replace
       */
      replaceChild: function(newChild, oldChild) {
        _insertBefore(this, newChild, oldChild, assertPreReplacementValidityInDocument);
        if (oldChild) {
          this.removeChild(oldChild);
        }
      },
      /**
       * Removes an existing child node from this node.
       *
       * @param {Node} oldChild
       * The child node to be removed.
       * @returns {Node}
       * Returns the removed child node.
       * @throws {DOMException}
       * Throws a DOMException if `oldChild` is not a child of `this`.
       * See {@link _removeChild} for more details.
       */
      removeChild: function(oldChild) {
        return _removeChild(this, oldChild);
      },
      /**
       * Appends a child node to this node.
       *
       * @param {Node} newChild
       * The child node to be appended to this node.
       * If it already exists in the DOM, it is removed from its original position.
       * @returns {Node}
       * Returns the appended child node.
       * @throws {DOMException}
       * Throws a DOMException if appending the node would result in a DOM tree that is not
       * well-formed, or if `newChild` is not a valid Node.
       * See {@link insertBefore} for more details.
       */
      appendChild: function(newChild) {
        return this.insertBefore(newChild, null);
      },
      /**
       * Determines whether this node has any child nodes.
       *
       * @returns {boolean}
       * Returns true if this node has any child nodes, and false otherwise.
       */
      hasChildNodes: function() {
        return this.firstChild != null;
      },
      /**
       * Creates a copy of the calling node.
       *
       * @param {boolean} deep
       * If true, the contents of the node are recursively copied.
       * If false, only the node itself (and its attributes, if it is an element) are copied.
       * @returns {Node}
       * Returns the newly created copy of the node.
       * @throws {DOMException}
       * May throw a DOMException if operations within {@link Element#setAttributeNode} or
       * {@link Node#appendChild} (which are potentially invoked in this method) do not meet their
       * specific constraints.
       * @see {@link cloneNode}
       */
      cloneNode: function(deep) {
        return cloneNode(this.ownerDocument || this, this, deep);
      },
      /**
       * Puts the specified node and all of its subtree into a "normalized" form. In a normalized
       * subtree, no text nodes in the subtree are empty and there are no adjacent text nodes.
       *
       * Specifically, this method merges any adjacent text nodes (i.e., nodes for which `nodeType`
       * is `TEXT_NODE`) into a single node with the combined data. It also removes any empty text
       * nodes.
       *
       * This method iterativly traverses all child nodes to normalize all descendent nodes within
       * the subtree.
       *
       * @throws {DOMException}
       * May throw a DOMException if operations within removeChild or appendData (which are
       * potentially invoked in this method) do not meet their specific constraints.
       * @since Modified in DOM Level 2
       * @see {@link Node.removeChild}
       * @see {@link CharacterData.appendData}
       * @see ../docs/walk-dom.md.
       */
      normalize: function() {
        walkDOM(this, null, {
          enter: function(node) {
            var child = node.firstChild;
            while (child) {
              var next = child.nextSibling;
              if (next !== null && next.nodeType === TEXT_NODE && child.nodeType === TEXT_NODE) {
                var tail = [];
                var sibling = next;
                while (sibling !== null && sibling.nodeType === TEXT_NODE) {
                  tail.push(sibling.data);
                  sibling = sibling.nextSibling;
                }
                var removed = child.nextSibling;
                while (removed !== sibling) {
                  var following = removed.nextSibling;
                  removed.parentNode = null;
                  removed.previousSibling = null;
                  removed.nextSibling = null;
                  removed = following;
                }
                child.nextSibling = sibling;
                if (sibling !== null) {
                  sibling.previousSibling = child;
                } else {
                  node.lastChild = child;
                }
                child.appendData(tail.join(""));
                _onUpdateChild(node.ownerDocument, node);
                child = sibling;
              } else {
                child = next;
              }
            }
            return true;
          }
        });
      },
      /**
       * Checks whether the DOM implementation implements a specific feature and its version.
       *
       * @deprecated
       * Since `DOMImplementation.hasFeature` is deprecated and always returns true.
       * @param {string} feature
       * The package name of the feature to test. This is the same name that can be passed to the
       * method `hasFeature` on `DOMImplementation`.
       * @param {string} version
       * This is the version number of the package name to test.
       * @returns {boolean}
       * Returns true in all cases in the current implementation.
       * @since Introduced in DOM Level 2
       * @see {@link DOMImplementation.hasFeature}
       */
      isSupported: function(feature, version) {
        return this.ownerDocument.implementation.hasFeature(feature, version);
      },
      /**
       * Look up the prefix associated to the given namespace URI, starting from this node.
       * **The default namespace declarations are ignored by this method.**
       * See Namespace Prefix Lookup for details on the algorithm used by this method.
       *
       * **This behavior is different from the in the specs**:
       * - no node type specific handling
       * - uses the internal attribute _nsMap for resolving namespaces that is updated when changing attributes
       *
       * @param {string | null} namespaceURI
       * The namespace URI for which to find the associated prefix.
       * @returns {string | null}
       * The associated prefix, if found; otherwise, null.
       * @see https://www.w3.org/TR/DOM-Level-3-Core/core.html#Node3-lookupNamespacePrefix
       * @see https://www.w3.org/TR/DOM-Level-3-Core/namespaces-algorithms.html#lookupNamespacePrefixAlgo
       * @see https://dom.spec.whatwg.org/#dom-node-lookupprefix
       * @see https://github.com/xmldom/xmldom/issues/322
       * @prettierignore
       */
      lookupPrefix: function(namespaceURI) {
        var el = this;
        while (el) {
          var map = el._nsMap;
          if (map) {
            for (var n in map) {
              if (hasOwn(map, n) && map[n] === namespaceURI) {
                return n;
              }
            }
          }
          el = el.nodeType == ATTRIBUTE_NODE ? el.ownerDocument : el.parentNode;
        }
        return null;
      },
      /**
       * This function is used to look up the namespace URI associated with the given prefix,
       * starting from this node.
       *
       * **This behavior is different from the in the specs**:
       * - no node type specific handling
       * - uses the internal attribute _nsMap for resolving namespaces that is updated when changing attributes
       *
       * @param {string | null} prefix
       * The prefix for which to find the associated namespace URI.
       * @returns {string | null}
       * The associated namespace URI, if found; otherwise, null.
       * @since DOM Level 3
       * @see https://dom.spec.whatwg.org/#dom-node-lookupnamespaceuri
       * @see https://www.w3.org/TR/DOM-Level-3-Core/core.html#Node3-lookupNamespaceURI
       * @prettierignore
       */
      lookupNamespaceURI: function(prefix) {
        var el = this;
        while (el) {
          var map = el._nsMap;
          if (map) {
            if (hasOwn(map, prefix)) {
              return map[prefix];
            }
          }
          el = el.nodeType == ATTRIBUTE_NODE ? el.ownerDocument : el.parentNode;
        }
        return null;
      },
      /**
       * Determines whether the given namespace URI is the default namespace.
       *
       * The function works by looking up the prefix associated with the given namespace URI. If no
       * prefix is found (i.e., the namespace URI is not registered in the namespace map of this
       * node or any of its ancestors), it returns `true`, implying the namespace URI is considered
       * the default.
       *
       * **This behavior is different from the in the specs**:
       * - no node type specific handling
       * - uses the internal attribute _nsMap for resolving namespaces that is updated when changing attributes
       *
       * @param {string | null} namespaceURI
       * The namespace URI to be checked.
       * @returns {boolean}
       * Returns true if the given namespace URI is the default namespace, false otherwise.
       * @since DOM Level 3
       * @see https://www.w3.org/TR/DOM-Level-3-Core/core.html#Node3-isDefaultNamespace
       * @see https://dom.spec.whatwg.org/#dom-node-isdefaultnamespace
       * @prettierignore
       */
      isDefaultNamespace: function(namespaceURI) {
        var prefix = this.lookupPrefix(namespaceURI);
        return prefix == null;
      },
      /**
       * Compares the reference node with a node with regard to their position in the document and
       * according to the document order.
       *
       * @param {Node} other
       * The node to compare the reference node to.
       * @returns {number}
       * Returns how the node is positioned relatively to the reference node according to the
       * bitmask. 0 if reference node and given node are the same.
       * @since DOM Level 3
       * @see https://www.w3.org/TR/2004/REC-DOM-Level-3-Core-20040407/core.html#Node3-compare
       * @see https://dom.spec.whatwg.org/#dom-node-comparedocumentposition
       */
      compareDocumentPosition: function(other) {
        if (this === other) return 0;
        var node1 = other;
        var node2 = this;
        var attr1 = null;
        var attr2 = null;
        if (node1 instanceof Attr) {
          attr1 = node1;
          node1 = attr1.ownerElement;
        }
        if (node2 instanceof Attr) {
          attr2 = node2;
          node2 = attr2.ownerElement;
          if (attr1 && node1 && node2 === node1) {
            for (var i = 0, attr; attr = node2.attributes[i]; i++) {
              if (attr === attr1)
                return DocumentPosition.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC + DocumentPosition.DOCUMENT_POSITION_PRECEDING;
              if (attr === attr2)
                return DocumentPosition.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC + DocumentPosition.DOCUMENT_POSITION_FOLLOWING;
            }
          }
        }
        if (!node1 || !node2 || node2.ownerDocument !== node1.ownerDocument) {
          return DocumentPosition.DOCUMENT_POSITION_DISCONNECTED + DocumentPosition.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC + (docGUID(node2.ownerDocument) > docGUID(node1.ownerDocument) ? DocumentPosition.DOCUMENT_POSITION_FOLLOWING : DocumentPosition.DOCUMENT_POSITION_PRECEDING);
        }
        if (attr2 && node1 === node2) {
          return DocumentPosition.DOCUMENT_POSITION_CONTAINS + DocumentPosition.DOCUMENT_POSITION_PRECEDING;
        }
        if (attr1 && node1 === node2) {
          return DocumentPosition.DOCUMENT_POSITION_CONTAINED_BY + DocumentPosition.DOCUMENT_POSITION_FOLLOWING;
        }
        var chain1 = [];
        var ancestor1 = node1.parentNode;
        while (ancestor1) {
          if (!attr2 && ancestor1 === node2) {
            return DocumentPosition.DOCUMENT_POSITION_CONTAINED_BY + DocumentPosition.DOCUMENT_POSITION_FOLLOWING;
          }
          chain1.push(ancestor1);
          ancestor1 = ancestor1.parentNode;
        }
        chain1.reverse();
        var chain2 = [];
        var ancestor2 = node2.parentNode;
        while (ancestor2) {
          if (!attr1 && ancestor2 === node1) {
            return DocumentPosition.DOCUMENT_POSITION_CONTAINS + DocumentPosition.DOCUMENT_POSITION_PRECEDING;
          }
          chain2.push(ancestor2);
          ancestor2 = ancestor2.parentNode;
        }
        chain2.reverse();
        var ca = commonAncestor(chain1, chain2);
        for (var n in ca.childNodes) {
          var child = ca.childNodes[n];
          if (child === node2) return DocumentPosition.DOCUMENT_POSITION_FOLLOWING;
          if (child === node1) return DocumentPosition.DOCUMENT_POSITION_PRECEDING;
          if (chain2.indexOf(child) >= 0) return DocumentPosition.DOCUMENT_POSITION_FOLLOWING;
          if (chain1.indexOf(child) >= 0) return DocumentPosition.DOCUMENT_POSITION_PRECEDING;
        }
        return 0;
      }
    };
    function _xmlEncoder(c2) {
      return c2 == "<" && "&lt;" || c2 == ">" && "&gt;" || c2 == "&" && "&amp;" || c2 == '"' && "&quot;" || "&#" + c2.charCodeAt() + ";";
    }
    copy(NodeType, Node);
    copy(NodeType, Node.prototype);
    copy(DocumentPosition, Node);
    copy(DocumentPosition, Node.prototype);
    function _visitNode(node, callback) {
      walkDOM(node, null, {
        enter: function(n) {
          return callback(n) ? walkDOM.STOP : true;
        }
      });
    }
    function walkDOM(node, context, callbacks) {
      var stack = [{ node, context, phase: walkDOM.ENTER }];
      while (stack.length > 0) {
        var frame = stack.pop();
        if (frame.phase === walkDOM.ENTER) {
          var childContext = callbacks.enter(frame.node, frame.context);
          if (childContext === walkDOM.STOP) {
            return walkDOM.STOP;
          }
          stack.push({ node: frame.node, context: childContext, phase: walkDOM.EXIT });
          if (childContext === null || childContext === void 0) {
            continue;
          }
          var child = frame.node.lastChild;
          while (child) {
            stack.push({ node: child, context: childContext, phase: walkDOM.ENTER });
            child = child.previousSibling;
          }
        } else {
          if (callbacks.exit) {
            callbacks.exit(frame.node, frame.context);
          }
        }
      }
    }
    walkDOM.STOP = /* @__PURE__ */ Symbol("walkDOM.STOP");
    walkDOM.ENTER = 0;
    walkDOM.EXIT = 1;
    function Document(symbol, options) {
      checkSymbol(symbol);
      var opt = options || {};
      this.ownerDocument = this;
      this.contentType = opt.contentType || MIME_TYPE.XML_APPLICATION;
      this.type = isHTMLMimeType(this.contentType) ? "html" : "xml";
    }
    function _onAddAttribute(doc, el, newAttr) {
      doc && doc._inc++;
      var ns = newAttr.namespaceURI;
      if (ns === NAMESPACE.XMLNS) {
        el._nsMap[newAttr.prefix ? newAttr.localName : ""] = newAttr.value;
      }
    }
    function _onRemoveAttribute(doc, el, newAttr, remove) {
      doc && doc._inc++;
      var ns = newAttr.namespaceURI;
      if (ns === NAMESPACE.XMLNS) {
        delete el._nsMap[newAttr.prefix ? newAttr.localName : ""];
      }
    }
    function _onUpdateChild(doc, parent, newChild) {
      if (doc && doc._inc) {
        doc._inc++;
        var childNodes = parent.childNodes;
        if (newChild && !newChild.nextSibling) {
          childNodes[childNodes.length++] = newChild;
        } else {
          var child = parent.firstChild;
          var i = 0;
          while (child) {
            childNodes[i++] = child;
            child = child.nextSibling;
          }
          childNodes.length = i;
          delete childNodes[childNodes.length];
        }
      }
    }
    function _removeChild(parentNode, child) {
      if (parentNode !== child.parentNode) {
        throw new DOMException(DOMException.NOT_FOUND_ERR, "child's parent is not parent");
      }
      var oldPreviousSibling = child.previousSibling;
      var oldNextSibling = child.nextSibling;
      if (oldPreviousSibling) {
        oldPreviousSibling.nextSibling = oldNextSibling;
      } else {
        parentNode.firstChild = oldNextSibling;
      }
      if (oldNextSibling) {
        oldNextSibling.previousSibling = oldPreviousSibling;
      } else {
        parentNode.lastChild = oldPreviousSibling;
      }
      _onUpdateChild(parentNode.ownerDocument, parentNode);
      child.parentNode = null;
      child.previousSibling = null;
      child.nextSibling = null;
      return child;
    }
    function hasValidParentNodeType(node) {
      return node && (node.nodeType === Node.DOCUMENT_NODE || node.nodeType === Node.DOCUMENT_FRAGMENT_NODE || node.nodeType === Node.ELEMENT_NODE);
    }
    function hasInsertableNodeType(node) {
      return node && (node.nodeType === Node.CDATA_SECTION_NODE || node.nodeType === Node.COMMENT_NODE || node.nodeType === Node.DOCUMENT_FRAGMENT_NODE || node.nodeType === Node.DOCUMENT_TYPE_NODE || node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.PROCESSING_INSTRUCTION_NODE || node.nodeType === Node.TEXT_NODE);
    }
    function isDocTypeNode(node) {
      return node && node.nodeType === Node.DOCUMENT_TYPE_NODE;
    }
    function isElementNode(node) {
      return node && node.nodeType === Node.ELEMENT_NODE;
    }
    function isTextNode(node) {
      return node && node.nodeType === Node.TEXT_NODE;
    }
    function isElementInsertionPossible(doc, child) {
      var parentChildNodes = doc.childNodes || [];
      if (find(parentChildNodes, isElementNode) || isDocTypeNode(child)) {
        return false;
      }
      var docTypeNode = find(parentChildNodes, isDocTypeNode);
      return !(child && docTypeNode && parentChildNodes.indexOf(docTypeNode) > parentChildNodes.indexOf(child));
    }
    function isElementReplacementPossible(doc, child) {
      var parentChildNodes = doc.childNodes || [];
      function hasElementChildThatIsNotChild(node) {
        return isElementNode(node) && node !== child;
      }
      if (find(parentChildNodes, hasElementChildThatIsNotChild)) {
        return false;
      }
      var docTypeNode = find(parentChildNodes, isDocTypeNode);
      return !(child && docTypeNode && parentChildNodes.indexOf(docTypeNode) > parentChildNodes.indexOf(child));
    }
    function assertPreInsertionValidity1to5(parent, node, child) {
      if (!hasValidParentNodeType(parent)) {
        throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "Unexpected parent node type " + parent.nodeType);
      }
      if (child && child.parentNode !== parent) {
        throw new DOMException(DOMException.NOT_FOUND_ERR, "child not in parent");
      }
      if (
        // 4. If `node` is not a DocumentFragment, DocumentType, Element, or CharacterData node, then throw a "HierarchyRequestError" DOMException.
        !hasInsertableNodeType(node) || // 5. If either `node` is a Text node and `parent` is a document,
        // the sax parser currently adds top level text nodes, this will be fixed in 0.9.0
        // || (node.nodeType === Node.TEXT_NODE && parent.nodeType === Node.DOCUMENT_NODE)
        // or `node` is a doctype and `parent` is not a document, then throw a "HierarchyRequestError" DOMException.
        isDocTypeNode(node) && parent.nodeType !== Node.DOCUMENT_NODE
      ) {
        throw new DOMException(
          DOMException.HIERARCHY_REQUEST_ERR,
          "Unexpected node type " + node.nodeType + " for parent node type " + parent.nodeType
        );
      }
    }
    function assertPreInsertionValidityInDocument(parent, node, child) {
      var parentChildNodes = parent.childNodes || [];
      var nodeChildNodes = node.childNodes || [];
      if (node.nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
        var nodeChildElements = nodeChildNodes.filter(isElementNode);
        if (nodeChildElements.length > 1 || find(nodeChildNodes, isTextNode)) {
          throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "More than one element or text in fragment");
        }
        if (nodeChildElements.length === 1 && !isElementInsertionPossible(parent, child)) {
          throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "Element in fragment can not be inserted before doctype");
        }
      }
      if (isElementNode(node)) {
        if (!isElementInsertionPossible(parent, child)) {
          throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "Only one element can be added and only after doctype");
        }
      }
      if (isDocTypeNode(node)) {
        if (find(parentChildNodes, isDocTypeNode)) {
          throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "Only one doctype is allowed");
        }
        var parentElementChild = find(parentChildNodes, isElementNode);
        if (child && parentChildNodes.indexOf(parentElementChild) < parentChildNodes.indexOf(child)) {
          throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "Doctype can only be inserted before an element");
        }
        if (!child && parentElementChild) {
          throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "Doctype can not be appended since element is present");
        }
      }
    }
    function assertPreReplacementValidityInDocument(parent, node, child) {
      var parentChildNodes = parent.childNodes || [];
      var nodeChildNodes = node.childNodes || [];
      if (node.nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
        var nodeChildElements = nodeChildNodes.filter(isElementNode);
        if (nodeChildElements.length > 1 || find(nodeChildNodes, isTextNode)) {
          throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "More than one element or text in fragment");
        }
        if (nodeChildElements.length === 1 && !isElementReplacementPossible(parent, child)) {
          throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "Element in fragment can not be inserted before doctype");
        }
      }
      if (isElementNode(node)) {
        if (!isElementReplacementPossible(parent, child)) {
          throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "Only one element can be added and only after doctype");
        }
      }
      if (isDocTypeNode(node)) {
        let hasDoctypeChildThatIsNotChild = function(node2) {
          return isDocTypeNode(node2) && node2 !== child;
        };
        if (find(parentChildNodes, hasDoctypeChildThatIsNotChild)) {
          throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "Only one doctype is allowed");
        }
        var parentElementChild = find(parentChildNodes, isElementNode);
        if (child && parentChildNodes.indexOf(parentElementChild) < parentChildNodes.indexOf(child)) {
          throw new DOMException(DOMException.HIERARCHY_REQUEST_ERR, "Doctype can only be inserted before an element");
        }
      }
    }
    function _insertBefore(parent, node, child, _inDocumentAssertion) {
      assertPreInsertionValidity1to5(parent, node, child);
      if (parent.nodeType === Node.DOCUMENT_NODE) {
        (_inDocumentAssertion || assertPreInsertionValidityInDocument)(parent, node, child);
      }
      var cp = node.parentNode;
      if (cp) {
        cp.removeChild(node);
      }
      if (node.nodeType === DOCUMENT_FRAGMENT_NODE) {
        var newFirst = node.firstChild;
        if (newFirst == null) {
          return node;
        }
        var newLast = node.lastChild;
      } else {
        newFirst = newLast = node;
      }
      var pre = child ? child.previousSibling : parent.lastChild;
      newFirst.previousSibling = pre;
      newLast.nextSibling = child;
      if (pre) {
        pre.nextSibling = newFirst;
      } else {
        parent.firstChild = newFirst;
      }
      if (child == null) {
        parent.lastChild = newLast;
      } else {
        child.previousSibling = newLast;
      }
      do {
        newFirst.parentNode = parent;
      } while (newFirst !== newLast && (newFirst = newFirst.nextSibling));
      _onUpdateChild(parent.ownerDocument || parent, parent, node);
      if (node.nodeType == DOCUMENT_FRAGMENT_NODE) {
        node.firstChild = node.lastChild = null;
      }
      return node;
    }
    Document.prototype = {
      /**
       * The implementation that created this document.
       *
       * @type DOMImplementation
       * @readonly
       */
      implementation: null,
      nodeName: "#document",
      nodeType: DOCUMENT_NODE,
      /**
       * The DocumentType node of the document.
       *
       * @type DocumentType
       * @readonly
       */
      doctype: null,
      documentElement: null,
      _inc: 1,
      insertBefore: function(newChild, refChild) {
        if (newChild.nodeType === DOCUMENT_FRAGMENT_NODE) {
          var child = newChild.firstChild;
          while (child) {
            var next = child.nextSibling;
            this.insertBefore(child, refChild);
            child = next;
          }
          return newChild;
        }
        _insertBefore(this, newChild, refChild);
        newChild.ownerDocument = this;
        if (this.documentElement === null && newChild.nodeType === ELEMENT_NODE) {
          this.documentElement = newChild;
        }
        return newChild;
      },
      removeChild: function(oldChild) {
        var removed = _removeChild(this, oldChild);
        if (removed === this.documentElement) {
          this.documentElement = null;
        }
        return removed;
      },
      replaceChild: function(newChild, oldChild) {
        _insertBefore(this, newChild, oldChild, assertPreReplacementValidityInDocument);
        newChild.ownerDocument = this;
        if (oldChild) {
          this.removeChild(oldChild);
        }
        if (isElementNode(newChild)) {
          this.documentElement = newChild;
        }
      },
      /**
       * Imports a node from another document into this document, creating a new copy owned by this
       * document. The source node and its subtree are not modified.
       *
       * @param {Node} importedNode
       * The node to import.
       * @param {boolean} deep
       * If true, the contents of the node are recursively imported.
       * If false, only the node itself (and its attributes, if it is an element) are imported.
       * @returns {Node}
       * Returns the newly created import of the node.
       * @see {@link importNode}
       * @see {@link https://dom.spec.whatwg.org/#dom-document-importnode}
       */
      importNode: function(importedNode, deep) {
        return importNode(this, importedNode, deep);
      },
      // Introduced in DOM Level 2:
      getElementById: function(id) {
        var rtv = null;
        _visitNode(this.documentElement, function(node) {
          if (node.nodeType == ELEMENT_NODE) {
            if (node.getAttribute("id") == id) {
              rtv = node;
              return true;
            }
          }
        });
        return rtv;
      },
      /**
       * Creates a new `Element` that is owned by this `Document`.
       * In HTML Documents `localName` is the lower cased `tagName`,
       * otherwise no transformation is being applied.
       * When `contentType` implies the HTML namespace, it will be set as `namespaceURI`.
       *
       * __This implementation differs from the specification:__ - The provided name is not checked
       * against the `Name` production,
       * so no related error will be thrown.
       * - There is no interface `HTMLElement`, it is always an `Element`.
       * - There is no support for a second argument to indicate using custom elements.
       *
       * @param {string} tagName
       * @returns {Element}
       * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement
       * @see https://dom.spec.whatwg.org/#dom-document-createelement
       * @see https://dom.spec.whatwg.org/#concept-create-element
       */
      createElement: function(tagName) {
        var node = new Element(PDC);
        node.ownerDocument = this;
        if (this.type === "html") {
          tagName = tagName.toLowerCase();
        }
        if (hasDefaultHTMLNamespace(this.contentType)) {
          node.namespaceURI = NAMESPACE.HTML;
        }
        node.nodeName = tagName;
        node.tagName = tagName;
        node.localName = tagName;
        node.childNodes = new NodeList();
        var attrs = node.attributes = new NamedNodeMap();
        attrs._ownerElement = node;
        return node;
      },
      /**
       * @returns {DocumentFragment}
       */
      createDocumentFragment: function() {
        var node = new DocumentFragment(PDC);
        node.ownerDocument = this;
        node.childNodes = new NodeList();
        return node;
      },
      /**
       * @param {string} data
       * @returns {Text}
       */
      createTextNode: function(data) {
        var node = new Text(PDC);
        node.ownerDocument = this;
        node.childNodes = new NodeList();
        node.appendData(data);
        return node;
      },
      /**
       * @param {string} data
       * @returns {Comment}
       * @see https://dom.spec.whatwg.org/#dom-document-createcomment
       * @see https://www.w3.org/TR/xml/#NT-Comment XML 1.0 production [15]
       * @see https://www.w3.org/TR/DOM-Parsing/#dfn-concept-serialize-xml §3.2.1.3
       *
       *      Note: no validation is performed at creation time. When the resulting document is
       *      serialized with `requireWellFormed: true`, the serializer throws `InvalidStateError`
       *      if the comment data contains `--` anywhere, ends with `-`, or contains characters
       *      outside the XML Char production (W3C DOM Parsing §3.2.1.3). Without that option the
       *      data is emitted verbatim.
       */
      createComment: function(data) {
        var node = new Comment(PDC);
        node.ownerDocument = this;
        node.childNodes = new NodeList();
        node.appendData(data);
        return node;
      },
      /**
       * Returns a new CDATASection node whose data is `data`.
       *
       * __This implementation differs from the specification:__ - calling this method on an HTML
       * document does not throw `NotSupportedError`.
       *
       * @param {string} data
       * @returns {CDATASection}
       * @throws {DOMException}
       * With code `INVALID_CHARACTER_ERR` if `data` contains `"]]>"`.
       * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/createCDATASection
       * @see https://dom.spec.whatwg.org/#dom-document-createcdatasection
       */
      createCDATASection: function(data) {
        if (data.indexOf("]]>") !== -1) {
          throw new DOMException(DOMException.INVALID_CHARACTER_ERR, 'data contains "]]>"');
        }
        var node = new CDATASection(PDC);
        node.ownerDocument = this;
        node.childNodes = new NodeList();
        node.appendData(data);
        return node;
      },
      /**
       * Returns a ProcessingInstruction node whose target is target and data is data.
       *
       * __This behavior is slightly different from the in the specs__:
       * - it does not do any input validation on the arguments and doesn't throw
       * "InvalidCharacterError".
       *
       * Note: When the resulting document is serialized with `requireWellFormed: true`, the
       * serializer throws `InvalidStateError` if `.target` is not a valid XML `NCName` (a `Name`
       * with no colon) or is an ASCII case-insensitive match for `"xml"`, or if `.data` contains
       * `?>` or characters outside the XML Char production (W3C DOM Parsing §3.2.1.7). Without that
       * option the target and data are emitted verbatim.
       *
       * @param {string} target
       * @param {string} data
       * @returns {ProcessingInstruction}
       * @see https://developer.mozilla.org/docs/Web/API/Document/createProcessingInstruction
       * @see https://dom.spec.whatwg.org/#dom-document-createprocessinginstruction
       * @see https://www.w3.org/TR/DOM-Parsing/#dfn-concept-serialize-xml §3.2.1.7
       */
      createProcessingInstruction: function(target, data) {
        var node = new ProcessingInstruction(PDC);
        node.ownerDocument = this;
        node.childNodes = new NodeList();
        node.nodeName = node.target = target;
        node.nodeValue = node.data = data;
        return node;
      },
      /**
       * Creates an `Attr` node that is owned by this document.
       * In HTML Documents `localName` is the lower cased `name`,
       * otherwise no transformation is being applied.
       *
       * __This implementation differs from the specification:__ - The provided name is not checked
       * against the `Name` production,
       * so no related error will be thrown.
       *
       * @param {string} name
       * @returns {Attr}
       * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/createAttribute
       * @see https://dom.spec.whatwg.org/#dom-document-createattribute
       */
      createAttribute: function(name2) {
        if (!g.QName_exact.test(name2)) {
          throw new DOMException(DOMException.INVALID_CHARACTER_ERR, 'invalid character in name "' + name2 + '"');
        }
        if (this.type === "html") {
          name2 = name2.toLowerCase();
        }
        return this._createAttribute(name2);
      },
      _createAttribute: function(name2) {
        var node = new Attr(PDC);
        node.ownerDocument = this;
        node.childNodes = new NodeList();
        node.name = name2;
        node.nodeName = name2;
        node.localName = name2;
        node.specified = true;
        return node;
      },
      /**
       * Creates an EntityReference object.
       * The current implementation does not fill the `childNodes` with those of the corresponding
       * `Entity`
       *
       * The `name` is validated against the XML `Name` production at creation time; an invalid name
       * throws `InvalidCharacterError`. When the resulting node is serialized with
       * `requireWellFormed: true`, the serializer re-validates `nodeName` against the XML `Name`
       * production and throws `InvalidStateError` if a later `nodeName` mutation made it invalid;
       * without that option the name is emitted verbatim.
       *
       * __This implementation differs from the specification:__ xmldom does not expand entities —
       * the parser resolves entity references inline and never constructs `EntityReference` nodes,
       * so this method is the only producer.
       *
       * @deprecated
       * In DOM Level 4.
       * @param {string} name
       * The name of the entity to reference. No namespace well-formedness checks are performed.
       * @returns {EntityReference}
       * @throws {DOMException}
       * With code `INVALID_CHARACTER_ERR` when `name` is not a valid XML `Name`.
       * @throws {DOMException}
       * with code `NOT_SUPPORTED_ERR` when the document is of type `html`
       * @see https://www.w3.org/TR/DOM-Level-3-Core/core.html#ID-392B75AE
       */
      createEntityReference: function(name2) {
        if (!g.Name_exact.test(name2)) {
          throw new DOMException(DOMException.INVALID_CHARACTER_ERR, 'not a valid xml name "' + name2 + '"');
        }
        if (this.type === "html") {
          throw new DOMException("document is an html document", DOMExceptionName.NotSupportedError);
        }
        var node = new EntityReference(PDC);
        node.ownerDocument = this;
        node.childNodes = new NodeList();
        node.nodeName = name2;
        return node;
      },
      // Introduced in DOM Level 2:
      /**
       * @param {string} namespaceURI
       * @param {string} qualifiedName
       * @returns {Element}
       */
      createElementNS: function(namespaceURI, qualifiedName) {
        var validated = validateAndExtract(namespaceURI, qualifiedName);
        var node = new Element(PDC);
        var attrs = node.attributes = new NamedNodeMap();
        node.childNodes = new NodeList();
        node.ownerDocument = this;
        node.nodeName = qualifiedName;
        node.tagName = qualifiedName;
        node.namespaceURI = validated[0];
        node.prefix = validated[1];
        node.localName = validated[2];
        attrs._ownerElement = node;
        return node;
      },
      // Introduced in DOM Level 2:
      /**
       * @param {string} namespaceURI
       * @param {string} qualifiedName
       * @returns {Attr}
       */
      createAttributeNS: function(namespaceURI, qualifiedName) {
        var validated = validateAndExtract(namespaceURI, qualifiedName);
        var node = new Attr(PDC);
        node.ownerDocument = this;
        node.childNodes = new NodeList();
        node.nodeName = qualifiedName;
        node.name = qualifiedName;
        node.specified = true;
        node.namespaceURI = validated[0];
        node.prefix = validated[1];
        node.localName = validated[2];
        return node;
      }
    };
    _extends(Document, Node);
    function Element(symbol) {
      checkSymbol(symbol);
      this._nsMap = /* @__PURE__ */ Object.create(null);
    }
    Element.prototype = {
      nodeType: ELEMENT_NODE,
      /**
       * The attributes of this element.
       *
       * @type {NamedNodeMap | null}
       */
      attributes: null,
      getQualifiedName: function() {
        return this.prefix ? this.prefix + ":" + this.localName : this.localName;
      },
      _isInHTMLDocumentAndNamespace: function() {
        return this.ownerDocument.type === "html" && this.namespaceURI === NAMESPACE.HTML;
      },
      /**
       * Implementaton of Level2 Core function hasAttributes.
       *
       * @returns {boolean}
       * True if attribute list is not empty.
       * @see https://www.w3.org/TR/DOM-Level-2-Core/#core-ID-NodeHasAttrs
       */
      hasAttributes: function() {
        return !!(this.attributes && this.attributes.length);
      },
      hasAttribute: function(name2) {
        return !!this.getAttributeNode(name2);
      },
      /**
       * Returns element’s first attribute whose qualified name is `name`, and `null`
       * if there is no such attribute.
       *
       * @param {string} name
       * @returns {string | null}
       */
      getAttribute: function(name2) {
        var attr = this.getAttributeNode(name2);
        return attr ? attr.value : null;
      },
      getAttributeNode: function(name2) {
        if (this._isInHTMLDocumentAndNamespace()) {
          name2 = name2.toLowerCase();
        }
        return this.attributes.getNamedItem(name2);
      },
      /**
       * Sets the value of element’s first attribute whose qualified name is qualifiedName to value.
       *
       * @param {string} name
       * @param {string} value
       */
      setAttribute: function(name2, value) {
        if (this._isInHTMLDocumentAndNamespace()) {
          name2 = name2.toLowerCase();
        }
        var attr = this.getAttributeNode(name2);
        if (attr) {
          attr.value = attr.nodeValue = "" + value;
        } else {
          attr = this.ownerDocument._createAttribute(name2);
          attr.value = attr.nodeValue = "" + value;
          this.setAttributeNode(attr);
        }
      },
      removeAttribute: function(name2) {
        var attr = this.getAttributeNode(name2);
        attr && this.removeAttributeNode(attr);
      },
      setAttributeNode: function(newAttr) {
        return this.attributes.setNamedItem(newAttr);
      },
      setAttributeNodeNS: function(newAttr) {
        return this.attributes.setNamedItemNS(newAttr);
      },
      removeAttributeNode: function(oldAttr) {
        return this.attributes.removeNamedItem(oldAttr.nodeName);
      },
      //get real attribute name,and remove it by removeAttributeNode
      removeAttributeNS: function(namespaceURI, localName) {
        var old = this.getAttributeNodeNS(namespaceURI, localName);
        old && this.removeAttributeNode(old);
      },
      hasAttributeNS: function(namespaceURI, localName) {
        return this.getAttributeNodeNS(namespaceURI, localName) != null;
      },
      /**
       * Returns element’s attribute whose namespace is `namespaceURI` and local name is
       * `localName`,
       * or `null` if there is no such attribute.
       *
       * @param {string} namespaceURI
       * @param {string} localName
       * @returns {string | null}
       */
      getAttributeNS: function(namespaceURI, localName) {
        var attr = this.getAttributeNodeNS(namespaceURI, localName);
        return attr ? attr.value : null;
      },
      /**
       * Sets the value of element’s attribute whose namespace is `namespaceURI` and local name is
       * `localName` to value.
       *
       * @param {string} namespaceURI
       * @param {string} qualifiedName
       * @param {string} value
       * @see https://dom.spec.whatwg.org/#dom-element-setattributens
       */
      setAttributeNS: function(namespaceURI, qualifiedName, value) {
        var validated = validateAndExtract(namespaceURI, qualifiedName);
        var localName = validated[2];
        var attr = this.getAttributeNodeNS(namespaceURI, localName);
        if (attr) {
          attr.value = attr.nodeValue = "" + value;
        } else {
          attr = this.ownerDocument.createAttributeNS(namespaceURI, qualifiedName);
          attr.value = attr.nodeValue = "" + value;
          this.setAttributeNode(attr);
        }
      },
      getAttributeNodeNS: function(namespaceURI, localName) {
        return this.attributes.getNamedItemNS(namespaceURI, localName);
      },
      /**
       * Returns a LiveNodeList of all child elements which have **all** of the given class name(s).
       *
       * Returns an empty list if `classNames` is an empty string or only contains HTML white space
       * characters.
       *
       * Warning: This returns a live LiveNodeList.
       * Changes in the DOM will reflect in the array as the changes occur.
       * If an element selected by this array no longer qualifies for the selector,
       * it will automatically be removed. Be aware of this for iteration purposes.
       *
       * @param {string} classNames
       * Is a string representing the class name(s) to match; multiple class names are separated by
       * (ASCII-)whitespace.
       * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/getElementsByClassName
       * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/getElementsByClassName
       * @see https://dom.spec.whatwg.org/#concept-getelementsbyclassname
       */
      getElementsByClassName: function(classNames) {
        var classNamesSet = toOrderedSet(classNames);
        return new LiveNodeList(this, function(base) {
          var ls = [];
          if (classNamesSet.length > 0) {
            _visitNode(base, function(node) {
              if (node !== base && node.nodeType === ELEMENT_NODE) {
                var nodeClassNames = node.getAttribute("class");
                if (nodeClassNames) {
                  var matches = classNames === nodeClassNames;
                  if (!matches) {
                    var nodeClassNamesSet = toOrderedSet(nodeClassNames);
                    matches = classNamesSet.every(arrayIncludes(nodeClassNamesSet));
                  }
                  if (matches) {
                    ls.push(node);
                  }
                }
              }
            });
          }
          return ls;
        });
      },
      /**
       * Returns a LiveNodeList of elements with the given qualifiedName.
       * Searching for all descendants can be done by passing `*` as `qualifiedName`.
       *
       * All descendants of the specified element are searched, but not the element itself.
       * The returned list is live, which means it updates itself with the DOM tree automatically.
       * Therefore, there is no need to call `Element.getElementsByTagName()`
       * with the same element and arguments repeatedly if the DOM changes in between calls.
       *
       * When called on an HTML element in an HTML document,
       * `getElementsByTagName` lower-cases the argument before searching for it.
       * This is undesirable when trying to match camel-cased SVG elements (such as
       * `<linearGradient>`) in an HTML document.
       * Instead, use `Element.getElementsByTagNameNS()`,
       * which preserves the capitalization of the tag name.
       *
       * `Element.getElementsByTagName` is similar to `Document.getElementsByTagName()`,
       * except that it only searches for elements that are descendants of the specified element.
       *
       * @param {string} qualifiedName
       * @returns {LiveNodeList}
       * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/getElementsByTagName
       * @see https://dom.spec.whatwg.org/#concept-getelementsbytagname
       */
      getElementsByTagName: function(qualifiedName) {
        var isHTMLDocument = (this.nodeType === DOCUMENT_NODE ? this : this.ownerDocument).type === "html";
        var lowerQualifiedName = qualifiedName.toLowerCase();
        return new LiveNodeList(this, function(base) {
          var ls = [];
          _visitNode(base, function(node) {
            if (node === base || node.nodeType !== ELEMENT_NODE) {
              return;
            }
            if (qualifiedName === "*") {
              ls.push(node);
            } else {
              var nodeQualifiedName = node.getQualifiedName();
              var matchingQName = isHTMLDocument && node.namespaceURI === NAMESPACE.HTML ? lowerQualifiedName : qualifiedName;
              if (nodeQualifiedName === matchingQName) {
                ls.push(node);
              }
            }
          });
          return ls;
        });
      },
      getElementsByTagNameNS: function(namespaceURI, localName) {
        return new LiveNodeList(this, function(base) {
          var ls = [];
          _visitNode(base, function(node) {
            if (node !== base && node.nodeType === ELEMENT_NODE && (namespaceURI === "*" || node.namespaceURI === namespaceURI) && (localName === "*" || node.localName == localName)) {
              ls.push(node);
            }
          });
          return ls;
        });
      }
    };
    Document.prototype.getElementsByClassName = Element.prototype.getElementsByClassName;
    Document.prototype.getElementsByTagName = Element.prototype.getElementsByTagName;
    Document.prototype.getElementsByTagNameNS = Element.prototype.getElementsByTagNameNS;
    _extends(Element, Node);
    function Attr(symbol) {
      checkSymbol(symbol);
      this.namespaceURI = null;
      this.prefix = null;
      this.ownerElement = null;
    }
    Attr.prototype.nodeType = ATTRIBUTE_NODE;
    _extends(Attr, Node);
    function CharacterData(symbol) {
      checkSymbol(symbol);
    }
    CharacterData.prototype = {
      data: "",
      substringData: function(offset, count) {
        return this.data.substring(offset, offset + count);
      },
      appendData: function(text) {
        text = this.data + text;
        this.nodeValue = this.data = text;
        this.length = text.length;
      },
      insertData: function(offset, text) {
        this.replaceData(offset, 0, text);
      },
      deleteData: function(offset, count) {
        this.replaceData(offset, count, "");
      },
      replaceData: function(offset, count, text) {
        var start = this.data.substring(0, offset);
        var end = this.data.substring(offset + count);
        text = start + text + end;
        this.nodeValue = this.data = text;
        this.length = text.length;
      }
    };
    _extends(CharacterData, Node);
    function Text(symbol) {
      checkSymbol(symbol);
    }
    Text.prototype = {
      nodeName: "#text",
      nodeType: TEXT_NODE,
      splitText: function(offset) {
        var text = this.data;
        var newText = text.substring(offset);
        text = text.substring(0, offset);
        this.data = this.nodeValue = text;
        this.length = text.length;
        var newNode = this.ownerDocument.createTextNode(newText);
        if (this.parentNode) {
          this.parentNode.insertBefore(newNode, this.nextSibling);
        }
        return newNode;
      }
    };
    _extends(Text, CharacterData);
    function Comment(symbol) {
      checkSymbol(symbol);
    }
    Comment.prototype = {
      nodeName: "#comment",
      nodeType: COMMENT_NODE
    };
    _extends(Comment, CharacterData);
    function CDATASection(symbol) {
      checkSymbol(symbol);
    }
    CDATASection.prototype = {
      nodeName: "#cdata-section",
      nodeType: CDATA_SECTION_NODE
    };
    _extends(CDATASection, Text);
    function DocumentType(symbol) {
      checkSymbol(symbol);
    }
    DocumentType.prototype.nodeType = DOCUMENT_TYPE_NODE;
    _extends(DocumentType, Node);
    function Notation(symbol) {
      checkSymbol(symbol);
    }
    Notation.prototype.nodeType = NOTATION_NODE;
    _extends(Notation, Node);
    function Entity(symbol) {
      checkSymbol(symbol);
    }
    Entity.prototype.nodeType = ENTITY_NODE;
    _extends(Entity, Node);
    function EntityReference(symbol) {
      checkSymbol(symbol);
    }
    EntityReference.prototype.nodeType = ENTITY_REFERENCE_NODE;
    _extends(EntityReference, Node);
    function DocumentFragment(symbol) {
      checkSymbol(symbol);
    }
    DocumentFragment.prototype.nodeName = "#document-fragment";
    DocumentFragment.prototype.nodeType = DOCUMENT_FRAGMENT_NODE;
    _extends(DocumentFragment, Node);
    function ProcessingInstruction(symbol) {
      checkSymbol(symbol);
    }
    ProcessingInstruction.prototype.nodeType = PROCESSING_INSTRUCTION_NODE;
    _extends(ProcessingInstruction, CharacterData);
    function XMLSerializer() {
    }
    XMLSerializer.prototype.serializeToString = function(node, options) {
      return nodeSerializeToString.call(node, options);
    };
    Node.prototype.toString = nodeSerializeToString;
    function nodeSerializeToString(options) {
      var opts;
      if (typeof options === "function") {
        opts = { requireWellFormed: false, splitCDATASections: true, nodeFilter: options };
      } else if (options != null) {
        opts = {
          requireWellFormed: !!options.requireWellFormed,
          splitCDATASections: options.splitCDATASections !== false,
          nodeFilter: options.nodeFilter || null
        };
      } else {
        opts = { requireWellFormed: false, splitCDATASections: true, nodeFilter: null };
      }
      var buf = [];
      var refNode = this.nodeType === DOCUMENT_NODE && this.documentElement || this;
      var prefix = refNode.prefix;
      var uri = refNode.namespaceURI;
      if (uri && prefix == null) {
        var prefix = refNode.lookupPrefix(uri);
        if (prefix == null) {
          var visibleNamespaces = [
            { namespace: uri, prefix: null }
            //{namespace:uri,prefix:''}
          ];
        }
      }
      serializeToString(this, buf, visibleNamespaces, opts);
      return buf.join("");
    }
    function needNamespaceDefine(node, isHTML, visibleNamespaces) {
      var prefix = node.prefix || "";
      var uri = node.namespaceURI;
      if (!uri) {
        return false;
      }
      if (prefix === "xml" && uri === NAMESPACE.XML || uri === NAMESPACE.XMLNS) {
        return false;
      }
      var i = visibleNamespaces.length;
      while (i--) {
        var ns = visibleNamespaces[i];
        if (ns.prefix === prefix) {
          return ns.namespace !== uri;
        }
      }
      return true;
    }
    function addSerializedAttribute(buf, qualifiedName, value, requireWellFormed) {
      if (requireWellFormed && !g.QName_exact.test(qualifiedName)) {
        throw new DOMException(
          'The attribute name "' + qualifiedName + '" is not a valid XML QName',
          DOMExceptionName.InvalidStateError
        );
      }
      buf.push(" ", qualifiedName, '="', value.replace(/[<>&"\t\n\r]/g, _xmlEncoder), '"');
    }
    function serializeToString(node, buf, visibleNamespaces, opts) {
      if (!visibleNamespaces) {
        visibleNamespaces = [];
      }
      var nodeFilter = opts.nodeFilter;
      var requireWellFormed = opts.requireWellFormed;
      var splitCDATASections = opts.splitCDATASections;
      var doc = node.nodeType === DOCUMENT_NODE ? node : node.ownerDocument;
      var isHTML = doc.type === "html";
      walkDOM(
        node,
        { ns: visibleNamespaces },
        {
          enter: function(n, ctx) {
            var namespaces = ctx.ns;
            if (nodeFilter) {
              n = nodeFilter(n);
              if (n) {
                if (typeof n == "string") {
                  buf.push(n);
                  return null;
                }
              } else {
                return null;
              }
            }
            switch (n.nodeType) {
              case ELEMENT_NODE:
                var attrs = n.attributes;
                var len = attrs.length;
                var nodeName = n.tagName;
                var prefixedNodeName = nodeName;
                if (!isHTML && !n.prefix && n.namespaceURI) {
                  var defaultNS;
                  for (var ai = 0; ai < attrs.length; ai++) {
                    if (attrs.item(ai).name === "xmlns") {
                      defaultNS = attrs.item(ai).value;
                      break;
                    }
                  }
                  if (!defaultNS) {
                    for (var nsi = namespaces.length - 1; nsi >= 0; nsi--) {
                      var nsEntry = namespaces[nsi];
                      if (nsEntry.prefix === "" && nsEntry.namespace === n.namespaceURI) {
                        defaultNS = nsEntry.namespace;
                        break;
                      }
                    }
                  }
                  if (defaultNS !== n.namespaceURI) {
                    for (var nsi = namespaces.length - 1; nsi >= 0; nsi--) {
                      var nsEntry = namespaces[nsi];
                      if (nsEntry.namespace === n.namespaceURI) {
                        if (nsEntry.prefix) {
                          prefixedNodeName = nsEntry.prefix + ":" + nodeName;
                        }
                        break;
                      }
                    }
                  }
                }
                if (requireWellFormed && !g.QName_exact.test(prefixedNodeName)) {
                  throw new DOMException(
                    'The element name "' + prefixedNodeName + '" is not a valid XML QName',
                    DOMExceptionName.InvalidStateError
                  );
                }
                buf.push("<", prefixedNodeName);
                var childNamespaces = namespaces.slice();
                for (var i = 0; i < len; i++) {
                  var attr = attrs.item(i);
                  if (attr.prefix == "xmlns") {
                    childNamespaces.push({
                      prefix: attr.localName,
                      namespace: attr.value
                    });
                  } else if (attr.nodeName == "xmlns") {
                    childNamespaces.push({ prefix: "", namespace: attr.value });
                  }
                }
                for (var i = 0; i < len; i++) {
                  var attr = attrs.item(i);
                  if (needNamespaceDefine(attr, isHTML, childNamespaces)) {
                    var attrPrefix = attr.prefix || "";
                    var uri = attr.namespaceURI;
                    addSerializedAttribute(buf, attrPrefix ? "xmlns:" + attrPrefix : "xmlns", uri, requireWellFormed);
                    childNamespaces.push({ prefix: attrPrefix, namespace: uri });
                  }
                  var filteredAttr = nodeFilter ? nodeFilter(attr) : attr;
                  if (filteredAttr) {
                    if (typeof filteredAttr === "string") {
                      buf.push(filteredAttr);
                    } else {
                      addSerializedAttribute(buf, filteredAttr.name, filteredAttr.value, requireWellFormed);
                    }
                  }
                }
                if (nodeName === prefixedNodeName && needNamespaceDefine(n, isHTML, childNamespaces)) {
                  var nodePrefix = n.prefix || "";
                  var uri = n.namespaceURI;
                  addSerializedAttribute(buf, nodePrefix ? "xmlns:" + nodePrefix : "xmlns", uri, requireWellFormed);
                  childNamespaces.push({ prefix: nodePrefix, namespace: uri });
                }
                var canCloseTag = !n.firstChild;
                if (canCloseTag && (isHTML || n.namespaceURI === NAMESPACE.HTML)) {
                  canCloseTag = isHTMLVoidElement(nodeName);
                }
                if (canCloseTag) {
                  buf.push("/>");
                  return null;
                }
                buf.push(">");
                if (isHTML && isHTMLRawTextElement(nodeName)) {
                  var child = n.firstChild;
                  while (child) {
                    if (child.data) {
                      buf.push(child.data);
                    } else {
                      serializeToString(child, buf, childNamespaces.slice(), opts);
                    }
                    child = child.nextSibling;
                  }
                  buf.push("</", prefixedNodeName, ">");
                  return null;
                }
                return { ns: childNamespaces, tag: prefixedNodeName };
              case DOCUMENT_NODE:
              case DOCUMENT_FRAGMENT_NODE:
                if (requireWellFormed && n.nodeType === DOCUMENT_NODE && n.documentElement == null) {
                  throw new DOMException("The Document has no documentElement", DOMExceptionName.InvalidStateError);
                }
                return { ns: namespaces };
              case ATTRIBUTE_NODE:
                addSerializedAttribute(buf, n.name, n.value, requireWellFormed);
                return null;
              case TEXT_NODE:
                if (requireWellFormed && g.InvalidChar.test(n.data)) {
                  throw new DOMException(
                    "The Text node data contains characters outside the XML Char production",
                    DOMExceptionName.InvalidStateError
                  );
                }
                buf.push(n.data.replace(/[<&>]/g, _xmlEncoder));
                return null;
              case CDATA_SECTION_NODE:
                if (requireWellFormed && n.data.indexOf("]]>") !== -1) {
                  throw new DOMException('The CDATASection data contains "]]>"', DOMExceptionName.InvalidStateError);
                }
                if (splitCDATASections) {
                  buf.push(g.CDATA_START, n.data.replace(/]]>/g, "]]]]><![CDATA[>"), g.CDATA_END);
                } else {
                  buf.push(g.CDATA_START, n.data, g.CDATA_END);
                }
                return null;
              case COMMENT_NODE:
                if (requireWellFormed) {
                  if (g.InvalidChar.test(n.data)) {
                    throw new DOMException(
                      "The comment node data contains characters outside the XML Char production",
                      DOMExceptionName.InvalidStateError
                    );
                  }
                  if (n.data.indexOf("--") !== -1 || n.data[n.data.length - 1] === "-") {
                    throw new DOMException(
                      'The comment node data contains "--" or ends with "-"',
                      DOMExceptionName.InvalidStateError
                    );
                  }
                }
                buf.push(g.COMMENT_START, n.data, g.COMMENT_END);
                return null;
              case DOCUMENT_TYPE_NODE:
                var pubid = n.publicId;
                var sysid = n.systemId;
                if (requireWellFormed) {
                  if (!g.Name_exact.test(n.name)) {
                    throw new DOMException(
                      'The doctype name "' + n.name + '" is not a valid XML Name',
                      DOMExceptionName.InvalidStateError
                    );
                  }
                  if (pubid && !g.PubidLiteral_match.test(pubid)) {
                    throw new DOMException("DocumentType publicId is not a valid PubidLiteral", DOMExceptionName.InvalidStateError);
                  }
                  if (sysid && sysid !== "." && !g.SystemLiteral_match.test(sysid)) {
                    throw new DOMException("DocumentType systemId is not a valid SystemLiteral", DOMExceptionName.InvalidStateError);
                  }
                  if (n.internalSubset && n.internalSubset.indexOf("]>") !== -1) {
                    throw new DOMException('DocumentType internalSubset contains "]>"', DOMExceptionName.InvalidStateError);
                  }
                }
                buf.push(g.DOCTYPE_DECL_START, " ", n.name);
                if (pubid) {
                  buf.push(" ", g.PUBLIC, " ", pubid);
                  if (sysid && sysid !== ".") {
                    buf.push(" ", sysid);
                  }
                } else if (sysid && sysid !== ".") {
                  buf.push(" ", g.SYSTEM, " ", sysid);
                }
                if (n.internalSubset) {
                  buf.push(" [", n.internalSubset, "]");
                }
                buf.push(">");
                return null;
              case PROCESSING_INSTRUCTION_NODE:
                if (requireWellFormed) {
                  if (!g.NCName_exact.test(n.target) || n.target.toLowerCase() === "xml") {
                    throw new DOMException(
                      'The processing instruction target "' + n.target + '" is not a valid XML NCName or is reserved',
                      DOMExceptionName.InvalidStateError
                    );
                  }
                  if (g.InvalidChar.test(n.data)) {
                    throw new DOMException(
                      "The ProcessingInstruction data contains characters outside the XML Char production",
                      DOMExceptionName.InvalidStateError
                    );
                  }
                  if (n.data.indexOf("?>") !== -1) {
                    throw new DOMException('The ProcessingInstruction data contains "?>"', DOMExceptionName.InvalidStateError);
                  }
                }
                buf.push("<?", n.target, " ", n.data, "?>");
                return null;
              case ENTITY_REFERENCE_NODE:
                if (requireWellFormed && !g.Name_exact.test(n.nodeName)) {
                  throw new DOMException(
                    'The entity reference name "' + n.nodeName + '" is not a valid XML Name',
                    DOMExceptionName.InvalidStateError
                  );
                }
                buf.push("&", n.nodeName, ";");
                return null;
              //case ENTITY_NODE:
              //case NOTATION_NODE:
              default:
                buf.push("??", n.nodeName);
                return null;
            }
          },
          exit: function(n, childCtx) {
            if (childCtx && childCtx.tag) {
              buf.push("</", childCtx.tag, ">");
            }
          }
        }
      );
    }
    function importNode(doc, node, deep) {
      var destRoot;
      walkDOM(node, null, {
        enter: function(srcNode, destParent) {
          var destNode = srcNode.cloneNode(false);
          destNode.ownerDocument = doc;
          destNode.parentNode = null;
          if (destParent === null) {
            destRoot = destNode;
          } else {
            destParent.appendChild(destNode);
          }
          var shouldDeep = srcNode.nodeType === ATTRIBUTE_NODE || deep;
          return shouldDeep ? destNode : null;
        }
      });
      return destRoot;
    }
    function cloneNode(doc, node, deep) {
      var destRoot;
      walkDOM(node, null, {
        enter: function(srcNode, destParent) {
          var destNode = new srcNode.constructor(PDC);
          for (var n in srcNode) {
            if (hasOwn(srcNode, n)) {
              var v2 = srcNode[n];
              if (typeof v2 != "object") {
                if (v2 != destNode[n]) {
                  destNode[n] = v2;
                }
              }
            }
          }
          if (srcNode.childNodes) {
            destNode.childNodes = new NodeList();
          }
          destNode.ownerDocument = doc;
          var shouldDeep = deep;
          switch (destNode.nodeType) {
            case ELEMENT_NODE:
              var attrs = srcNode.attributes;
              var attrs2 = destNode.attributes = new NamedNodeMap();
              var len = attrs.length;
              attrs2._ownerElement = destNode;
              for (var i = 0; i < len; i++) {
                destNode.setAttributeNode(cloneNode(doc, attrs.item(i), true));
              }
              break;
            case ATTRIBUTE_NODE:
              shouldDeep = true;
          }
          if (destParent !== null) {
            destParent.appendChild(destNode);
          } else {
            destRoot = destNode;
          }
          return shouldDeep ? destNode : null;
        }
      });
      return destRoot;
    }
    function __set__(object, key, value) {
      object[key] = value;
    }
    function childrenRefresh(node) {
      var ls = [];
      var child = node.firstChild;
      while (child) {
        if (child.nodeType === ELEMENT_NODE) {
          ls.push(child);
        }
        child = child.nextSibling;
      }
      return ls;
    }
    try {
      if (Object.defineProperty) {
        Object.defineProperty(LiveNodeList.prototype, "length", {
          get: function() {
            _updateLiveList(this);
            return this.$$length;
          }
        });
        Object.defineProperty(Node.prototype, "textContent", {
          get: function() {
            if (this.nodeType === ELEMENT_NODE || this.nodeType === DOCUMENT_FRAGMENT_NODE) {
              var buf = [];
              walkDOM(this, null, {
                enter: function(n) {
                  if (n.nodeType === ELEMENT_NODE || n.nodeType === DOCUMENT_FRAGMENT_NODE) {
                    return true;
                  }
                  if (n.nodeType === PROCESSING_INSTRUCTION_NODE || n.nodeType === COMMENT_NODE) {
                    return null;
                  }
                  buf.push(n.nodeValue);
                }
              });
              return buf.join("");
            }
            return this.nodeValue;
          },
          set: function(data) {
            switch (this.nodeType) {
              case ELEMENT_NODE:
              case DOCUMENT_FRAGMENT_NODE:
                while (this.firstChild) {
                  this.removeChild(this.firstChild);
                }
                if (data || String(data)) {
                  this.appendChild(this.ownerDocument.createTextNode(data));
                }
                break;
              default:
                this.data = data;
                this.value = data;
                this.nodeValue = data;
            }
          }
        });
        Object.defineProperty(CharacterData.prototype, "data", {
          get: function() {
            return this._data != null ? this._data : "";
          },
          set: function(v2) {
            this._data = v2;
            this.length = typeof v2 === "string" ? v2.length : 0;
          }
        });
        Object.defineProperty(CharacterData.prototype, "nodeValue", {
          get: function() {
            return this.data;
          },
          set: function(v2) {
            this.data = v2;
          },
          enumerable: true,
          configurable: true
        });
        Object.defineProperty(Element.prototype, "children", {
          get: function() {
            return new LiveNodeList(this, childrenRefresh);
          }
        });
        Object.defineProperty(Document.prototype, "children", {
          get: function() {
            return new LiveNodeList(this, childrenRefresh);
          }
        });
        Object.defineProperty(DocumentFragment.prototype, "children", {
          get: function() {
            return new LiveNodeList(this, childrenRefresh);
          }
        });
        __set__ = function(object, key, value) {
          object["$$" + key] = value;
        };
      }
    } catch (e) {
    }
    exports._updateLiveList = _updateLiveList;
    exports.Attr = Attr;
    exports.CDATASection = CDATASection;
    exports.CharacterData = CharacterData;
    exports.Comment = Comment;
    exports.Document = Document;
    exports.DocumentFragment = DocumentFragment;
    exports.DocumentType = DocumentType;
    exports.DOMImplementation = DOMImplementation;
    exports.Element = Element;
    exports.Entity = Entity;
    exports.EntityReference = EntityReference;
    exports.LiveNodeList = LiveNodeList;
    exports.NamedNodeMap = NamedNodeMap;
    exports.Node = Node;
    exports.NodeList = NodeList;
    exports.Notation = Notation;
    exports.Text = Text;
    exports.ProcessingInstruction = ProcessingInstruction;
    exports.walkDOM = walkDOM;
    exports.XMLSerializer = XMLSerializer;
  }
});

// node_modules/@xmldom/xmldom/lib/entities.js
var require_entities = __commonJS({
  "node_modules/@xmldom/xmldom/lib/entities.js"(exports) {
    "use strict";
    var freeze = require_conventions().freeze;
    exports.XML_ENTITIES = freeze({
      amp: "&",
      apos: "'",
      gt: ">",
      lt: "<",
      quot: '"'
    });
    exports.HTML_ENTITIES = freeze({
      Aacute: "\xC1",
      aacute: "\xE1",
      Abreve: "\u0102",
      abreve: "\u0103",
      ac: "\u223E",
      acd: "\u223F",
      acE: "\u223E\u0333",
      Acirc: "\xC2",
      acirc: "\xE2",
      acute: "\xB4",
      Acy: "\u0410",
      acy: "\u0430",
      AElig: "\xC6",
      aelig: "\xE6",
      af: "\u2061",
      Afr: "\u{1D504}",
      afr: "\u{1D51E}",
      Agrave: "\xC0",
      agrave: "\xE0",
      alefsym: "\u2135",
      aleph: "\u2135",
      Alpha: "\u0391",
      alpha: "\u03B1",
      Amacr: "\u0100",
      amacr: "\u0101",
      amalg: "\u2A3F",
      AMP: "&",
      amp: "&",
      And: "\u2A53",
      and: "\u2227",
      andand: "\u2A55",
      andd: "\u2A5C",
      andslope: "\u2A58",
      andv: "\u2A5A",
      ang: "\u2220",
      ange: "\u29A4",
      angle: "\u2220",
      angmsd: "\u2221",
      angmsdaa: "\u29A8",
      angmsdab: "\u29A9",
      angmsdac: "\u29AA",
      angmsdad: "\u29AB",
      angmsdae: "\u29AC",
      angmsdaf: "\u29AD",
      angmsdag: "\u29AE",
      angmsdah: "\u29AF",
      angrt: "\u221F",
      angrtvb: "\u22BE",
      angrtvbd: "\u299D",
      angsph: "\u2222",
      angst: "\xC5",
      angzarr: "\u237C",
      Aogon: "\u0104",
      aogon: "\u0105",
      Aopf: "\u{1D538}",
      aopf: "\u{1D552}",
      ap: "\u2248",
      apacir: "\u2A6F",
      apE: "\u2A70",
      ape: "\u224A",
      apid: "\u224B",
      apos: "'",
      ApplyFunction: "\u2061",
      approx: "\u2248",
      approxeq: "\u224A",
      Aring: "\xC5",
      aring: "\xE5",
      Ascr: "\u{1D49C}",
      ascr: "\u{1D4B6}",
      Assign: "\u2254",
      ast: "*",
      asymp: "\u2248",
      asympeq: "\u224D",
      Atilde: "\xC3",
      atilde: "\xE3",
      Auml: "\xC4",
      auml: "\xE4",
      awconint: "\u2233",
      awint: "\u2A11",
      backcong: "\u224C",
      backepsilon: "\u03F6",
      backprime: "\u2035",
      backsim: "\u223D",
      backsimeq: "\u22CD",
      Backslash: "\u2216",
      Barv: "\u2AE7",
      barvee: "\u22BD",
      Barwed: "\u2306",
      barwed: "\u2305",
      barwedge: "\u2305",
      bbrk: "\u23B5",
      bbrktbrk: "\u23B6",
      bcong: "\u224C",
      Bcy: "\u0411",
      bcy: "\u0431",
      bdquo: "\u201E",
      becaus: "\u2235",
      Because: "\u2235",
      because: "\u2235",
      bemptyv: "\u29B0",
      bepsi: "\u03F6",
      bernou: "\u212C",
      Bernoullis: "\u212C",
      Beta: "\u0392",
      beta: "\u03B2",
      beth: "\u2136",
      between: "\u226C",
      Bfr: "\u{1D505}",
      bfr: "\u{1D51F}",
      bigcap: "\u22C2",
      bigcirc: "\u25EF",
      bigcup: "\u22C3",
      bigodot: "\u2A00",
      bigoplus: "\u2A01",
      bigotimes: "\u2A02",
      bigsqcup: "\u2A06",
      bigstar: "\u2605",
      bigtriangledown: "\u25BD",
      bigtriangleup: "\u25B3",
      biguplus: "\u2A04",
      bigvee: "\u22C1",
      bigwedge: "\u22C0",
      bkarow: "\u290D",
      blacklozenge: "\u29EB",
      blacksquare: "\u25AA",
      blacktriangle: "\u25B4",
      blacktriangledown: "\u25BE",
      blacktriangleleft: "\u25C2",
      blacktriangleright: "\u25B8",
      blank: "\u2423",
      blk12: "\u2592",
      blk14: "\u2591",
      blk34: "\u2593",
      block: "\u2588",
      bne: "=\u20E5",
      bnequiv: "\u2261\u20E5",
      bNot: "\u2AED",
      bnot: "\u2310",
      Bopf: "\u{1D539}",
      bopf: "\u{1D553}",
      bot: "\u22A5",
      bottom: "\u22A5",
      bowtie: "\u22C8",
      boxbox: "\u29C9",
      boxDL: "\u2557",
      boxDl: "\u2556",
      boxdL: "\u2555",
      boxdl: "\u2510",
      boxDR: "\u2554",
      boxDr: "\u2553",
      boxdR: "\u2552",
      boxdr: "\u250C",
      boxH: "\u2550",
      boxh: "\u2500",
      boxHD: "\u2566",
      boxHd: "\u2564",
      boxhD: "\u2565",
      boxhd: "\u252C",
      boxHU: "\u2569",
      boxHu: "\u2567",
      boxhU: "\u2568",
      boxhu: "\u2534",
      boxminus: "\u229F",
      boxplus: "\u229E",
      boxtimes: "\u22A0",
      boxUL: "\u255D",
      boxUl: "\u255C",
      boxuL: "\u255B",
      boxul: "\u2518",
      boxUR: "\u255A",
      boxUr: "\u2559",
      boxuR: "\u2558",
      boxur: "\u2514",
      boxV: "\u2551",
      boxv: "\u2502",
      boxVH: "\u256C",
      boxVh: "\u256B",
      boxvH: "\u256A",
      boxvh: "\u253C",
      boxVL: "\u2563",
      boxVl: "\u2562",
      boxvL: "\u2561",
      boxvl: "\u2524",
      boxVR: "\u2560",
      boxVr: "\u255F",
      boxvR: "\u255E",
      boxvr: "\u251C",
      bprime: "\u2035",
      Breve: "\u02D8",
      breve: "\u02D8",
      brvbar: "\xA6",
      Bscr: "\u212C",
      bscr: "\u{1D4B7}",
      bsemi: "\u204F",
      bsim: "\u223D",
      bsime: "\u22CD",
      bsol: "\\",
      bsolb: "\u29C5",
      bsolhsub: "\u27C8",
      bull: "\u2022",
      bullet: "\u2022",
      bump: "\u224E",
      bumpE: "\u2AAE",
      bumpe: "\u224F",
      Bumpeq: "\u224E",
      bumpeq: "\u224F",
      Cacute: "\u0106",
      cacute: "\u0107",
      Cap: "\u22D2",
      cap: "\u2229",
      capand: "\u2A44",
      capbrcup: "\u2A49",
      capcap: "\u2A4B",
      capcup: "\u2A47",
      capdot: "\u2A40",
      CapitalDifferentialD: "\u2145",
      caps: "\u2229\uFE00",
      caret: "\u2041",
      caron: "\u02C7",
      Cayleys: "\u212D",
      ccaps: "\u2A4D",
      Ccaron: "\u010C",
      ccaron: "\u010D",
      Ccedil: "\xC7",
      ccedil: "\xE7",
      Ccirc: "\u0108",
      ccirc: "\u0109",
      Cconint: "\u2230",
      ccups: "\u2A4C",
      ccupssm: "\u2A50",
      Cdot: "\u010A",
      cdot: "\u010B",
      cedil: "\xB8",
      Cedilla: "\xB8",
      cemptyv: "\u29B2",
      cent: "\xA2",
      CenterDot: "\xB7",
      centerdot: "\xB7",
      Cfr: "\u212D",
      cfr: "\u{1D520}",
      CHcy: "\u0427",
      chcy: "\u0447",
      check: "\u2713",
      checkmark: "\u2713",
      Chi: "\u03A7",
      chi: "\u03C7",
      cir: "\u25CB",
      circ: "\u02C6",
      circeq: "\u2257",
      circlearrowleft: "\u21BA",
      circlearrowright: "\u21BB",
      circledast: "\u229B",
      circledcirc: "\u229A",
      circleddash: "\u229D",
      CircleDot: "\u2299",
      circledR: "\xAE",
      circledS: "\u24C8",
      CircleMinus: "\u2296",
      CirclePlus: "\u2295",
      CircleTimes: "\u2297",
      cirE: "\u29C3",
      cire: "\u2257",
      cirfnint: "\u2A10",
      cirmid: "\u2AEF",
      cirscir: "\u29C2",
      ClockwiseContourIntegral: "\u2232",
      CloseCurlyDoubleQuote: "\u201D",
      CloseCurlyQuote: "\u2019",
      clubs: "\u2663",
      clubsuit: "\u2663",
      Colon: "\u2237",
      colon: ":",
      Colone: "\u2A74",
      colone: "\u2254",
      coloneq: "\u2254",
      comma: ",",
      commat: "@",
      comp: "\u2201",
      compfn: "\u2218",
      complement: "\u2201",
      complexes: "\u2102",
      cong: "\u2245",
      congdot: "\u2A6D",
      Congruent: "\u2261",
      Conint: "\u222F",
      conint: "\u222E",
      ContourIntegral: "\u222E",
      Copf: "\u2102",
      copf: "\u{1D554}",
      coprod: "\u2210",
      Coproduct: "\u2210",
      COPY: "\xA9",
      copy: "\xA9",
      copysr: "\u2117",
      CounterClockwiseContourIntegral: "\u2233",
      crarr: "\u21B5",
      Cross: "\u2A2F",
      cross: "\u2717",
      Cscr: "\u{1D49E}",
      cscr: "\u{1D4B8}",
      csub: "\u2ACF",
      csube: "\u2AD1",
      csup: "\u2AD0",
      csupe: "\u2AD2",
      ctdot: "\u22EF",
      cudarrl: "\u2938",
      cudarrr: "\u2935",
      cuepr: "\u22DE",
      cuesc: "\u22DF",
      cularr: "\u21B6",
      cularrp: "\u293D",
      Cup: "\u22D3",
      cup: "\u222A",
      cupbrcap: "\u2A48",
      CupCap: "\u224D",
      cupcap: "\u2A46",
      cupcup: "\u2A4A",
      cupdot: "\u228D",
      cupor: "\u2A45",
      cups: "\u222A\uFE00",
      curarr: "\u21B7",
      curarrm: "\u293C",
      curlyeqprec: "\u22DE",
      curlyeqsucc: "\u22DF",
      curlyvee: "\u22CE",
      curlywedge: "\u22CF",
      curren: "\xA4",
      curvearrowleft: "\u21B6",
      curvearrowright: "\u21B7",
      cuvee: "\u22CE",
      cuwed: "\u22CF",
      cwconint: "\u2232",
      cwint: "\u2231",
      cylcty: "\u232D",
      Dagger: "\u2021",
      dagger: "\u2020",
      daleth: "\u2138",
      Darr: "\u21A1",
      dArr: "\u21D3",
      darr: "\u2193",
      dash: "\u2010",
      Dashv: "\u2AE4",
      dashv: "\u22A3",
      dbkarow: "\u290F",
      dblac: "\u02DD",
      Dcaron: "\u010E",
      dcaron: "\u010F",
      Dcy: "\u0414",
      dcy: "\u0434",
      DD: "\u2145",
      dd: "\u2146",
      ddagger: "\u2021",
      ddarr: "\u21CA",
      DDotrahd: "\u2911",
      ddotseq: "\u2A77",
      deg: "\xB0",
      Del: "\u2207",
      Delta: "\u0394",
      delta: "\u03B4",
      demptyv: "\u29B1",
      dfisht: "\u297F",
      Dfr: "\u{1D507}",
      dfr: "\u{1D521}",
      dHar: "\u2965",
      dharl: "\u21C3",
      dharr: "\u21C2",
      DiacriticalAcute: "\xB4",
      DiacriticalDot: "\u02D9",
      DiacriticalDoubleAcute: "\u02DD",
      DiacriticalGrave: "`",
      DiacriticalTilde: "\u02DC",
      diam: "\u22C4",
      Diamond: "\u22C4",
      diamond: "\u22C4",
      diamondsuit: "\u2666",
      diams: "\u2666",
      die: "\xA8",
      DifferentialD: "\u2146",
      digamma: "\u03DD",
      disin: "\u22F2",
      div: "\xF7",
      divide: "\xF7",
      divideontimes: "\u22C7",
      divonx: "\u22C7",
      DJcy: "\u0402",
      djcy: "\u0452",
      dlcorn: "\u231E",
      dlcrop: "\u230D",
      dollar: "$",
      Dopf: "\u{1D53B}",
      dopf: "\u{1D555}",
      Dot: "\xA8",
      dot: "\u02D9",
      DotDot: "\u20DC",
      doteq: "\u2250",
      doteqdot: "\u2251",
      DotEqual: "\u2250",
      dotminus: "\u2238",
      dotplus: "\u2214",
      dotsquare: "\u22A1",
      doublebarwedge: "\u2306",
      DoubleContourIntegral: "\u222F",
      DoubleDot: "\xA8",
      DoubleDownArrow: "\u21D3",
      DoubleLeftArrow: "\u21D0",
      DoubleLeftRightArrow: "\u21D4",
      DoubleLeftTee: "\u2AE4",
      DoubleLongLeftArrow: "\u27F8",
      DoubleLongLeftRightArrow: "\u27FA",
      DoubleLongRightArrow: "\u27F9",
      DoubleRightArrow: "\u21D2",
      DoubleRightTee: "\u22A8",
      DoubleUpArrow: "\u21D1",
      DoubleUpDownArrow: "\u21D5",
      DoubleVerticalBar: "\u2225",
      DownArrow: "\u2193",
      Downarrow: "\u21D3",
      downarrow: "\u2193",
      DownArrowBar: "\u2913",
      DownArrowUpArrow: "\u21F5",
      DownBreve: "\u0311",
      downdownarrows: "\u21CA",
      downharpoonleft: "\u21C3",
      downharpoonright: "\u21C2",
      DownLeftRightVector: "\u2950",
      DownLeftTeeVector: "\u295E",
      DownLeftVector: "\u21BD",
      DownLeftVectorBar: "\u2956",
      DownRightTeeVector: "\u295F",
      DownRightVector: "\u21C1",
      DownRightVectorBar: "\u2957",
      DownTee: "\u22A4",
      DownTeeArrow: "\u21A7",
      drbkarow: "\u2910",
      drcorn: "\u231F",
      drcrop: "\u230C",
      Dscr: "\u{1D49F}",
      dscr: "\u{1D4B9}",
      DScy: "\u0405",
      dscy: "\u0455",
      dsol: "\u29F6",
      Dstrok: "\u0110",
      dstrok: "\u0111",
      dtdot: "\u22F1",
      dtri: "\u25BF",
      dtrif: "\u25BE",
      duarr: "\u21F5",
      duhar: "\u296F",
      dwangle: "\u29A6",
      DZcy: "\u040F",
      dzcy: "\u045F",
      dzigrarr: "\u27FF",
      Eacute: "\xC9",
      eacute: "\xE9",
      easter: "\u2A6E",
      Ecaron: "\u011A",
      ecaron: "\u011B",
      ecir: "\u2256",
      Ecirc: "\xCA",
      ecirc: "\xEA",
      ecolon: "\u2255",
      Ecy: "\u042D",
      ecy: "\u044D",
      eDDot: "\u2A77",
      Edot: "\u0116",
      eDot: "\u2251",
      edot: "\u0117",
      ee: "\u2147",
      efDot: "\u2252",
      Efr: "\u{1D508}",
      efr: "\u{1D522}",
      eg: "\u2A9A",
      Egrave: "\xC8",
      egrave: "\xE8",
      egs: "\u2A96",
      egsdot: "\u2A98",
      el: "\u2A99",
      Element: "\u2208",
      elinters: "\u23E7",
      ell: "\u2113",
      els: "\u2A95",
      elsdot: "\u2A97",
      Emacr: "\u0112",
      emacr: "\u0113",
      empty: "\u2205",
      emptyset: "\u2205",
      EmptySmallSquare: "\u25FB",
      emptyv: "\u2205",
      EmptyVerySmallSquare: "\u25AB",
      emsp: "\u2003",
      emsp13: "\u2004",
      emsp14: "\u2005",
      ENG: "\u014A",
      eng: "\u014B",
      ensp: "\u2002",
      Eogon: "\u0118",
      eogon: "\u0119",
      Eopf: "\u{1D53C}",
      eopf: "\u{1D556}",
      epar: "\u22D5",
      eparsl: "\u29E3",
      eplus: "\u2A71",
      epsi: "\u03B5",
      Epsilon: "\u0395",
      epsilon: "\u03B5",
      epsiv: "\u03F5",
      eqcirc: "\u2256",
      eqcolon: "\u2255",
      eqsim: "\u2242",
      eqslantgtr: "\u2A96",
      eqslantless: "\u2A95",
      Equal: "\u2A75",
      equals: "=",
      EqualTilde: "\u2242",
      equest: "\u225F",
      Equilibrium: "\u21CC",
      equiv: "\u2261",
      equivDD: "\u2A78",
      eqvparsl: "\u29E5",
      erarr: "\u2971",
      erDot: "\u2253",
      Escr: "\u2130",
      escr: "\u212F",
      esdot: "\u2250",
      Esim: "\u2A73",
      esim: "\u2242",
      Eta: "\u0397",
      eta: "\u03B7",
      ETH: "\xD0",
      eth: "\xF0",
      Euml: "\xCB",
      euml: "\xEB",
      euro: "\u20AC",
      excl: "!",
      exist: "\u2203",
      Exists: "\u2203",
      expectation: "\u2130",
      ExponentialE: "\u2147",
      exponentiale: "\u2147",
      fallingdotseq: "\u2252",
      Fcy: "\u0424",
      fcy: "\u0444",
      female: "\u2640",
      ffilig: "\uFB03",
      fflig: "\uFB00",
      ffllig: "\uFB04",
      Ffr: "\u{1D509}",
      ffr: "\u{1D523}",
      filig: "\uFB01",
      FilledSmallSquare: "\u25FC",
      FilledVerySmallSquare: "\u25AA",
      fjlig: "fj",
      flat: "\u266D",
      fllig: "\uFB02",
      fltns: "\u25B1",
      fnof: "\u0192",
      Fopf: "\u{1D53D}",
      fopf: "\u{1D557}",
      ForAll: "\u2200",
      forall: "\u2200",
      fork: "\u22D4",
      forkv: "\u2AD9",
      Fouriertrf: "\u2131",
      fpartint: "\u2A0D",
      frac12: "\xBD",
      frac13: "\u2153",
      frac14: "\xBC",
      frac15: "\u2155",
      frac16: "\u2159",
      frac18: "\u215B",
      frac23: "\u2154",
      frac25: "\u2156",
      frac34: "\xBE",
      frac35: "\u2157",
      frac38: "\u215C",
      frac45: "\u2158",
      frac56: "\u215A",
      frac58: "\u215D",
      frac78: "\u215E",
      frasl: "\u2044",
      frown: "\u2322",
      Fscr: "\u2131",
      fscr: "\u{1D4BB}",
      gacute: "\u01F5",
      Gamma: "\u0393",
      gamma: "\u03B3",
      Gammad: "\u03DC",
      gammad: "\u03DD",
      gap: "\u2A86",
      Gbreve: "\u011E",
      gbreve: "\u011F",
      Gcedil: "\u0122",
      Gcirc: "\u011C",
      gcirc: "\u011D",
      Gcy: "\u0413",
      gcy: "\u0433",
      Gdot: "\u0120",
      gdot: "\u0121",
      gE: "\u2267",
      ge: "\u2265",
      gEl: "\u2A8C",
      gel: "\u22DB",
      geq: "\u2265",
      geqq: "\u2267",
      geqslant: "\u2A7E",
      ges: "\u2A7E",
      gescc: "\u2AA9",
      gesdot: "\u2A80",
      gesdoto: "\u2A82",
      gesdotol: "\u2A84",
      gesl: "\u22DB\uFE00",
      gesles: "\u2A94",
      Gfr: "\u{1D50A}",
      gfr: "\u{1D524}",
      Gg: "\u22D9",
      gg: "\u226B",
      ggg: "\u22D9",
      gimel: "\u2137",
      GJcy: "\u0403",
      gjcy: "\u0453",
      gl: "\u2277",
      gla: "\u2AA5",
      glE: "\u2A92",
      glj: "\u2AA4",
      gnap: "\u2A8A",
      gnapprox: "\u2A8A",
      gnE: "\u2269",
      gne: "\u2A88",
      gneq: "\u2A88",
      gneqq: "\u2269",
      gnsim: "\u22E7",
      Gopf: "\u{1D53E}",
      gopf: "\u{1D558}",
      grave: "`",
      GreaterEqual: "\u2265",
      GreaterEqualLess: "\u22DB",
      GreaterFullEqual: "\u2267",
      GreaterGreater: "\u2AA2",
      GreaterLess: "\u2277",
      GreaterSlantEqual: "\u2A7E",
      GreaterTilde: "\u2273",
      Gscr: "\u{1D4A2}",
      gscr: "\u210A",
      gsim: "\u2273",
      gsime: "\u2A8E",
      gsiml: "\u2A90",
      Gt: "\u226B",
      GT: ">",
      gt: ">",
      gtcc: "\u2AA7",
      gtcir: "\u2A7A",
      gtdot: "\u22D7",
      gtlPar: "\u2995",
      gtquest: "\u2A7C",
      gtrapprox: "\u2A86",
      gtrarr: "\u2978",
      gtrdot: "\u22D7",
      gtreqless: "\u22DB",
      gtreqqless: "\u2A8C",
      gtrless: "\u2277",
      gtrsim: "\u2273",
      gvertneqq: "\u2269\uFE00",
      gvnE: "\u2269\uFE00",
      Hacek: "\u02C7",
      hairsp: "\u200A",
      half: "\xBD",
      hamilt: "\u210B",
      HARDcy: "\u042A",
      hardcy: "\u044A",
      hArr: "\u21D4",
      harr: "\u2194",
      harrcir: "\u2948",
      harrw: "\u21AD",
      Hat: "^",
      hbar: "\u210F",
      Hcirc: "\u0124",
      hcirc: "\u0125",
      hearts: "\u2665",
      heartsuit: "\u2665",
      hellip: "\u2026",
      hercon: "\u22B9",
      Hfr: "\u210C",
      hfr: "\u{1D525}",
      HilbertSpace: "\u210B",
      hksearow: "\u2925",
      hkswarow: "\u2926",
      hoarr: "\u21FF",
      homtht: "\u223B",
      hookleftarrow: "\u21A9",
      hookrightarrow: "\u21AA",
      Hopf: "\u210D",
      hopf: "\u{1D559}",
      horbar: "\u2015",
      HorizontalLine: "\u2500",
      Hscr: "\u210B",
      hscr: "\u{1D4BD}",
      hslash: "\u210F",
      Hstrok: "\u0126",
      hstrok: "\u0127",
      HumpDownHump: "\u224E",
      HumpEqual: "\u224F",
      hybull: "\u2043",
      hyphen: "\u2010",
      Iacute: "\xCD",
      iacute: "\xED",
      ic: "\u2063",
      Icirc: "\xCE",
      icirc: "\xEE",
      Icy: "\u0418",
      icy: "\u0438",
      Idot: "\u0130",
      IEcy: "\u0415",
      iecy: "\u0435",
      iexcl: "\xA1",
      iff: "\u21D4",
      Ifr: "\u2111",
      ifr: "\u{1D526}",
      Igrave: "\xCC",
      igrave: "\xEC",
      ii: "\u2148",
      iiiint: "\u2A0C",
      iiint: "\u222D",
      iinfin: "\u29DC",
      iiota: "\u2129",
      IJlig: "\u0132",
      ijlig: "\u0133",
      Im: "\u2111",
      Imacr: "\u012A",
      imacr: "\u012B",
      image: "\u2111",
      ImaginaryI: "\u2148",
      imagline: "\u2110",
      imagpart: "\u2111",
      imath: "\u0131",
      imof: "\u22B7",
      imped: "\u01B5",
      Implies: "\u21D2",
      in: "\u2208",
      incare: "\u2105",
      infin: "\u221E",
      infintie: "\u29DD",
      inodot: "\u0131",
      Int: "\u222C",
      int: "\u222B",
      intcal: "\u22BA",
      integers: "\u2124",
      Integral: "\u222B",
      intercal: "\u22BA",
      Intersection: "\u22C2",
      intlarhk: "\u2A17",
      intprod: "\u2A3C",
      InvisibleComma: "\u2063",
      InvisibleTimes: "\u2062",
      IOcy: "\u0401",
      iocy: "\u0451",
      Iogon: "\u012E",
      iogon: "\u012F",
      Iopf: "\u{1D540}",
      iopf: "\u{1D55A}",
      Iota: "\u0399",
      iota: "\u03B9",
      iprod: "\u2A3C",
      iquest: "\xBF",
      Iscr: "\u2110",
      iscr: "\u{1D4BE}",
      isin: "\u2208",
      isindot: "\u22F5",
      isinE: "\u22F9",
      isins: "\u22F4",
      isinsv: "\u22F3",
      isinv: "\u2208",
      it: "\u2062",
      Itilde: "\u0128",
      itilde: "\u0129",
      Iukcy: "\u0406",
      iukcy: "\u0456",
      Iuml: "\xCF",
      iuml: "\xEF",
      Jcirc: "\u0134",
      jcirc: "\u0135",
      Jcy: "\u0419",
      jcy: "\u0439",
      Jfr: "\u{1D50D}",
      jfr: "\u{1D527}",
      jmath: "\u0237",
      Jopf: "\u{1D541}",
      jopf: "\u{1D55B}",
      Jscr: "\u{1D4A5}",
      jscr: "\u{1D4BF}",
      Jsercy: "\u0408",
      jsercy: "\u0458",
      Jukcy: "\u0404",
      jukcy: "\u0454",
      Kappa: "\u039A",
      kappa: "\u03BA",
      kappav: "\u03F0",
      Kcedil: "\u0136",
      kcedil: "\u0137",
      Kcy: "\u041A",
      kcy: "\u043A",
      Kfr: "\u{1D50E}",
      kfr: "\u{1D528}",
      kgreen: "\u0138",
      KHcy: "\u0425",
      khcy: "\u0445",
      KJcy: "\u040C",
      kjcy: "\u045C",
      Kopf: "\u{1D542}",
      kopf: "\u{1D55C}",
      Kscr: "\u{1D4A6}",
      kscr: "\u{1D4C0}",
      lAarr: "\u21DA",
      Lacute: "\u0139",
      lacute: "\u013A",
      laemptyv: "\u29B4",
      lagran: "\u2112",
      Lambda: "\u039B",
      lambda: "\u03BB",
      Lang: "\u27EA",
      lang: "\u27E8",
      langd: "\u2991",
      langle: "\u27E8",
      lap: "\u2A85",
      Laplacetrf: "\u2112",
      laquo: "\xAB",
      Larr: "\u219E",
      lArr: "\u21D0",
      larr: "\u2190",
      larrb: "\u21E4",
      larrbfs: "\u291F",
      larrfs: "\u291D",
      larrhk: "\u21A9",
      larrlp: "\u21AB",
      larrpl: "\u2939",
      larrsim: "\u2973",
      larrtl: "\u21A2",
      lat: "\u2AAB",
      lAtail: "\u291B",
      latail: "\u2919",
      late: "\u2AAD",
      lates: "\u2AAD\uFE00",
      lBarr: "\u290E",
      lbarr: "\u290C",
      lbbrk: "\u2772",
      lbrace: "{",
      lbrack: "[",
      lbrke: "\u298B",
      lbrksld: "\u298F",
      lbrkslu: "\u298D",
      Lcaron: "\u013D",
      lcaron: "\u013E",
      Lcedil: "\u013B",
      lcedil: "\u013C",
      lceil: "\u2308",
      lcub: "{",
      Lcy: "\u041B",
      lcy: "\u043B",
      ldca: "\u2936",
      ldquo: "\u201C",
      ldquor: "\u201E",
      ldrdhar: "\u2967",
      ldrushar: "\u294B",
      ldsh: "\u21B2",
      lE: "\u2266",
      le: "\u2264",
      LeftAngleBracket: "\u27E8",
      LeftArrow: "\u2190",
      Leftarrow: "\u21D0",
      leftarrow: "\u2190",
      LeftArrowBar: "\u21E4",
      LeftArrowRightArrow: "\u21C6",
      leftarrowtail: "\u21A2",
      LeftCeiling: "\u2308",
      LeftDoubleBracket: "\u27E6",
      LeftDownTeeVector: "\u2961",
      LeftDownVector: "\u21C3",
      LeftDownVectorBar: "\u2959",
      LeftFloor: "\u230A",
      leftharpoondown: "\u21BD",
      leftharpoonup: "\u21BC",
      leftleftarrows: "\u21C7",
      LeftRightArrow: "\u2194",
      Leftrightarrow: "\u21D4",
      leftrightarrow: "\u2194",
      leftrightarrows: "\u21C6",
      leftrightharpoons: "\u21CB",
      leftrightsquigarrow: "\u21AD",
      LeftRightVector: "\u294E",
      LeftTee: "\u22A3",
      LeftTeeArrow: "\u21A4",
      LeftTeeVector: "\u295A",
      leftthreetimes: "\u22CB",
      LeftTriangle: "\u22B2",
      LeftTriangleBar: "\u29CF",
      LeftTriangleEqual: "\u22B4",
      LeftUpDownVector: "\u2951",
      LeftUpTeeVector: "\u2960",
      LeftUpVector: "\u21BF",
      LeftUpVectorBar: "\u2958",
      LeftVector: "\u21BC",
      LeftVectorBar: "\u2952",
      lEg: "\u2A8B",
      leg: "\u22DA",
      leq: "\u2264",
      leqq: "\u2266",
      leqslant: "\u2A7D",
      les: "\u2A7D",
      lescc: "\u2AA8",
      lesdot: "\u2A7F",
      lesdoto: "\u2A81",
      lesdotor: "\u2A83",
      lesg: "\u22DA\uFE00",
      lesges: "\u2A93",
      lessapprox: "\u2A85",
      lessdot: "\u22D6",
      lesseqgtr: "\u22DA",
      lesseqqgtr: "\u2A8B",
      LessEqualGreater: "\u22DA",
      LessFullEqual: "\u2266",
      LessGreater: "\u2276",
      lessgtr: "\u2276",
      LessLess: "\u2AA1",
      lesssim: "\u2272",
      LessSlantEqual: "\u2A7D",
      LessTilde: "\u2272",
      lfisht: "\u297C",
      lfloor: "\u230A",
      Lfr: "\u{1D50F}",
      lfr: "\u{1D529}",
      lg: "\u2276",
      lgE: "\u2A91",
      lHar: "\u2962",
      lhard: "\u21BD",
      lharu: "\u21BC",
      lharul: "\u296A",
      lhblk: "\u2584",
      LJcy: "\u0409",
      ljcy: "\u0459",
      Ll: "\u22D8",
      ll: "\u226A",
      llarr: "\u21C7",
      llcorner: "\u231E",
      Lleftarrow: "\u21DA",
      llhard: "\u296B",
      lltri: "\u25FA",
      Lmidot: "\u013F",
      lmidot: "\u0140",
      lmoust: "\u23B0",
      lmoustache: "\u23B0",
      lnap: "\u2A89",
      lnapprox: "\u2A89",
      lnE: "\u2268",
      lne: "\u2A87",
      lneq: "\u2A87",
      lneqq: "\u2268",
      lnsim: "\u22E6",
      loang: "\u27EC",
      loarr: "\u21FD",
      lobrk: "\u27E6",
      LongLeftArrow: "\u27F5",
      Longleftarrow: "\u27F8",
      longleftarrow: "\u27F5",
      LongLeftRightArrow: "\u27F7",
      Longleftrightarrow: "\u27FA",
      longleftrightarrow: "\u27F7",
      longmapsto: "\u27FC",
      LongRightArrow: "\u27F6",
      Longrightarrow: "\u27F9",
      longrightarrow: "\u27F6",
      looparrowleft: "\u21AB",
      looparrowright: "\u21AC",
      lopar: "\u2985",
      Lopf: "\u{1D543}",
      lopf: "\u{1D55D}",
      loplus: "\u2A2D",
      lotimes: "\u2A34",
      lowast: "\u2217",
      lowbar: "_",
      LowerLeftArrow: "\u2199",
      LowerRightArrow: "\u2198",
      loz: "\u25CA",
      lozenge: "\u25CA",
      lozf: "\u29EB",
      lpar: "(",
      lparlt: "\u2993",
      lrarr: "\u21C6",
      lrcorner: "\u231F",
      lrhar: "\u21CB",
      lrhard: "\u296D",
      lrm: "\u200E",
      lrtri: "\u22BF",
      lsaquo: "\u2039",
      Lscr: "\u2112",
      lscr: "\u{1D4C1}",
      Lsh: "\u21B0",
      lsh: "\u21B0",
      lsim: "\u2272",
      lsime: "\u2A8D",
      lsimg: "\u2A8F",
      lsqb: "[",
      lsquo: "\u2018",
      lsquor: "\u201A",
      Lstrok: "\u0141",
      lstrok: "\u0142",
      Lt: "\u226A",
      LT: "<",
      lt: "<",
      ltcc: "\u2AA6",
      ltcir: "\u2A79",
      ltdot: "\u22D6",
      lthree: "\u22CB",
      ltimes: "\u22C9",
      ltlarr: "\u2976",
      ltquest: "\u2A7B",
      ltri: "\u25C3",
      ltrie: "\u22B4",
      ltrif: "\u25C2",
      ltrPar: "\u2996",
      lurdshar: "\u294A",
      luruhar: "\u2966",
      lvertneqq: "\u2268\uFE00",
      lvnE: "\u2268\uFE00",
      macr: "\xAF",
      male: "\u2642",
      malt: "\u2720",
      maltese: "\u2720",
      Map: "\u2905",
      map: "\u21A6",
      mapsto: "\u21A6",
      mapstodown: "\u21A7",
      mapstoleft: "\u21A4",
      mapstoup: "\u21A5",
      marker: "\u25AE",
      mcomma: "\u2A29",
      Mcy: "\u041C",
      mcy: "\u043C",
      mdash: "\u2014",
      mDDot: "\u223A",
      measuredangle: "\u2221",
      MediumSpace: "\u205F",
      Mellintrf: "\u2133",
      Mfr: "\u{1D510}",
      mfr: "\u{1D52A}",
      mho: "\u2127",
      micro: "\xB5",
      mid: "\u2223",
      midast: "*",
      midcir: "\u2AF0",
      middot: "\xB7",
      minus: "\u2212",
      minusb: "\u229F",
      minusd: "\u2238",
      minusdu: "\u2A2A",
      MinusPlus: "\u2213",
      mlcp: "\u2ADB",
      mldr: "\u2026",
      mnplus: "\u2213",
      models: "\u22A7",
      Mopf: "\u{1D544}",
      mopf: "\u{1D55E}",
      mp: "\u2213",
      Mscr: "\u2133",
      mscr: "\u{1D4C2}",
      mstpos: "\u223E",
      Mu: "\u039C",
      mu: "\u03BC",
      multimap: "\u22B8",
      mumap: "\u22B8",
      nabla: "\u2207",
      Nacute: "\u0143",
      nacute: "\u0144",
      nang: "\u2220\u20D2",
      nap: "\u2249",
      napE: "\u2A70\u0338",
      napid: "\u224B\u0338",
      napos: "\u0149",
      napprox: "\u2249",
      natur: "\u266E",
      natural: "\u266E",
      naturals: "\u2115",
      nbsp: "\xA0",
      nbump: "\u224E\u0338",
      nbumpe: "\u224F\u0338",
      ncap: "\u2A43",
      Ncaron: "\u0147",
      ncaron: "\u0148",
      Ncedil: "\u0145",
      ncedil: "\u0146",
      ncong: "\u2247",
      ncongdot: "\u2A6D\u0338",
      ncup: "\u2A42",
      Ncy: "\u041D",
      ncy: "\u043D",
      ndash: "\u2013",
      ne: "\u2260",
      nearhk: "\u2924",
      neArr: "\u21D7",
      nearr: "\u2197",
      nearrow: "\u2197",
      nedot: "\u2250\u0338",
      NegativeMediumSpace: "\u200B",
      NegativeThickSpace: "\u200B",
      NegativeThinSpace: "\u200B",
      NegativeVeryThinSpace: "\u200B",
      nequiv: "\u2262",
      nesear: "\u2928",
      nesim: "\u2242\u0338",
      NestedGreaterGreater: "\u226B",
      NestedLessLess: "\u226A",
      NewLine: "\n",
      nexist: "\u2204",
      nexists: "\u2204",
      Nfr: "\u{1D511}",
      nfr: "\u{1D52B}",
      ngE: "\u2267\u0338",
      nge: "\u2271",
      ngeq: "\u2271",
      ngeqq: "\u2267\u0338",
      ngeqslant: "\u2A7E\u0338",
      nges: "\u2A7E\u0338",
      nGg: "\u22D9\u0338",
      ngsim: "\u2275",
      nGt: "\u226B\u20D2",
      ngt: "\u226F",
      ngtr: "\u226F",
      nGtv: "\u226B\u0338",
      nhArr: "\u21CE",
      nharr: "\u21AE",
      nhpar: "\u2AF2",
      ni: "\u220B",
      nis: "\u22FC",
      nisd: "\u22FA",
      niv: "\u220B",
      NJcy: "\u040A",
      njcy: "\u045A",
      nlArr: "\u21CD",
      nlarr: "\u219A",
      nldr: "\u2025",
      nlE: "\u2266\u0338",
      nle: "\u2270",
      nLeftarrow: "\u21CD",
      nleftarrow: "\u219A",
      nLeftrightarrow: "\u21CE",
      nleftrightarrow: "\u21AE",
      nleq: "\u2270",
      nleqq: "\u2266\u0338",
      nleqslant: "\u2A7D\u0338",
      nles: "\u2A7D\u0338",
      nless: "\u226E",
      nLl: "\u22D8\u0338",
      nlsim: "\u2274",
      nLt: "\u226A\u20D2",
      nlt: "\u226E",
      nltri: "\u22EA",
      nltrie: "\u22EC",
      nLtv: "\u226A\u0338",
      nmid: "\u2224",
      NoBreak: "\u2060",
      NonBreakingSpace: "\xA0",
      Nopf: "\u2115",
      nopf: "\u{1D55F}",
      Not: "\u2AEC",
      not: "\xAC",
      NotCongruent: "\u2262",
      NotCupCap: "\u226D",
      NotDoubleVerticalBar: "\u2226",
      NotElement: "\u2209",
      NotEqual: "\u2260",
      NotEqualTilde: "\u2242\u0338",
      NotExists: "\u2204",
      NotGreater: "\u226F",
      NotGreaterEqual: "\u2271",
      NotGreaterFullEqual: "\u2267\u0338",
      NotGreaterGreater: "\u226B\u0338",
      NotGreaterLess: "\u2279",
      NotGreaterSlantEqual: "\u2A7E\u0338",
      NotGreaterTilde: "\u2275",
      NotHumpDownHump: "\u224E\u0338",
      NotHumpEqual: "\u224F\u0338",
      notin: "\u2209",
      notindot: "\u22F5\u0338",
      notinE: "\u22F9\u0338",
      notinva: "\u2209",
      notinvb: "\u22F7",
      notinvc: "\u22F6",
      NotLeftTriangle: "\u22EA",
      NotLeftTriangleBar: "\u29CF\u0338",
      NotLeftTriangleEqual: "\u22EC",
      NotLess: "\u226E",
      NotLessEqual: "\u2270",
      NotLessGreater: "\u2278",
      NotLessLess: "\u226A\u0338",
      NotLessSlantEqual: "\u2A7D\u0338",
      NotLessTilde: "\u2274",
      NotNestedGreaterGreater: "\u2AA2\u0338",
      NotNestedLessLess: "\u2AA1\u0338",
      notni: "\u220C",
      notniva: "\u220C",
      notnivb: "\u22FE",
      notnivc: "\u22FD",
      NotPrecedes: "\u2280",
      NotPrecedesEqual: "\u2AAF\u0338",
      NotPrecedesSlantEqual: "\u22E0",
      NotReverseElement: "\u220C",
      NotRightTriangle: "\u22EB",
      NotRightTriangleBar: "\u29D0\u0338",
      NotRightTriangleEqual: "\u22ED",
      NotSquareSubset: "\u228F\u0338",
      NotSquareSubsetEqual: "\u22E2",
      NotSquareSuperset: "\u2290\u0338",
      NotSquareSupersetEqual: "\u22E3",
      NotSubset: "\u2282\u20D2",
      NotSubsetEqual: "\u2288",
      NotSucceeds: "\u2281",
      NotSucceedsEqual: "\u2AB0\u0338",
      NotSucceedsSlantEqual: "\u22E1",
      NotSucceedsTilde: "\u227F\u0338",
      NotSuperset: "\u2283\u20D2",
      NotSupersetEqual: "\u2289",
      NotTilde: "\u2241",
      NotTildeEqual: "\u2244",
      NotTildeFullEqual: "\u2247",
      NotTildeTilde: "\u2249",
      NotVerticalBar: "\u2224",
      npar: "\u2226",
      nparallel: "\u2226",
      nparsl: "\u2AFD\u20E5",
      npart: "\u2202\u0338",
      npolint: "\u2A14",
      npr: "\u2280",
      nprcue: "\u22E0",
      npre: "\u2AAF\u0338",
      nprec: "\u2280",
      npreceq: "\u2AAF\u0338",
      nrArr: "\u21CF",
      nrarr: "\u219B",
      nrarrc: "\u2933\u0338",
      nrarrw: "\u219D\u0338",
      nRightarrow: "\u21CF",
      nrightarrow: "\u219B",
      nrtri: "\u22EB",
      nrtrie: "\u22ED",
      nsc: "\u2281",
      nsccue: "\u22E1",
      nsce: "\u2AB0\u0338",
      Nscr: "\u{1D4A9}",
      nscr: "\u{1D4C3}",
      nshortmid: "\u2224",
      nshortparallel: "\u2226",
      nsim: "\u2241",
      nsime: "\u2244",
      nsimeq: "\u2244",
      nsmid: "\u2224",
      nspar: "\u2226",
      nsqsube: "\u22E2",
      nsqsupe: "\u22E3",
      nsub: "\u2284",
      nsubE: "\u2AC5\u0338",
      nsube: "\u2288",
      nsubset: "\u2282\u20D2",
      nsubseteq: "\u2288",
      nsubseteqq: "\u2AC5\u0338",
      nsucc: "\u2281",
      nsucceq: "\u2AB0\u0338",
      nsup: "\u2285",
      nsupE: "\u2AC6\u0338",
      nsupe: "\u2289",
      nsupset: "\u2283\u20D2",
      nsupseteq: "\u2289",
      nsupseteqq: "\u2AC6\u0338",
      ntgl: "\u2279",
      Ntilde: "\xD1",
      ntilde: "\xF1",
      ntlg: "\u2278",
      ntriangleleft: "\u22EA",
      ntrianglelefteq: "\u22EC",
      ntriangleright: "\u22EB",
      ntrianglerighteq: "\u22ED",
      Nu: "\u039D",
      nu: "\u03BD",
      num: "#",
      numero: "\u2116",
      numsp: "\u2007",
      nvap: "\u224D\u20D2",
      nVDash: "\u22AF",
      nVdash: "\u22AE",
      nvDash: "\u22AD",
      nvdash: "\u22AC",
      nvge: "\u2265\u20D2",
      nvgt: ">\u20D2",
      nvHarr: "\u2904",
      nvinfin: "\u29DE",
      nvlArr: "\u2902",
      nvle: "\u2264\u20D2",
      nvlt: "<\u20D2",
      nvltrie: "\u22B4\u20D2",
      nvrArr: "\u2903",
      nvrtrie: "\u22B5\u20D2",
      nvsim: "\u223C\u20D2",
      nwarhk: "\u2923",
      nwArr: "\u21D6",
      nwarr: "\u2196",
      nwarrow: "\u2196",
      nwnear: "\u2927",
      Oacute: "\xD3",
      oacute: "\xF3",
      oast: "\u229B",
      ocir: "\u229A",
      Ocirc: "\xD4",
      ocirc: "\xF4",
      Ocy: "\u041E",
      ocy: "\u043E",
      odash: "\u229D",
      Odblac: "\u0150",
      odblac: "\u0151",
      odiv: "\u2A38",
      odot: "\u2299",
      odsold: "\u29BC",
      OElig: "\u0152",
      oelig: "\u0153",
      ofcir: "\u29BF",
      Ofr: "\u{1D512}",
      ofr: "\u{1D52C}",
      ogon: "\u02DB",
      Ograve: "\xD2",
      ograve: "\xF2",
      ogt: "\u29C1",
      ohbar: "\u29B5",
      ohm: "\u03A9",
      oint: "\u222E",
      olarr: "\u21BA",
      olcir: "\u29BE",
      olcross: "\u29BB",
      oline: "\u203E",
      olt: "\u29C0",
      Omacr: "\u014C",
      omacr: "\u014D",
      Omega: "\u03A9",
      omega: "\u03C9",
      Omicron: "\u039F",
      omicron: "\u03BF",
      omid: "\u29B6",
      ominus: "\u2296",
      Oopf: "\u{1D546}",
      oopf: "\u{1D560}",
      opar: "\u29B7",
      OpenCurlyDoubleQuote: "\u201C",
      OpenCurlyQuote: "\u2018",
      operp: "\u29B9",
      oplus: "\u2295",
      Or: "\u2A54",
      or: "\u2228",
      orarr: "\u21BB",
      ord: "\u2A5D",
      order: "\u2134",
      orderof: "\u2134",
      ordf: "\xAA",
      ordm: "\xBA",
      origof: "\u22B6",
      oror: "\u2A56",
      orslope: "\u2A57",
      orv: "\u2A5B",
      oS: "\u24C8",
      Oscr: "\u{1D4AA}",
      oscr: "\u2134",
      Oslash: "\xD8",
      oslash: "\xF8",
      osol: "\u2298",
      Otilde: "\xD5",
      otilde: "\xF5",
      Otimes: "\u2A37",
      otimes: "\u2297",
      otimesas: "\u2A36",
      Ouml: "\xD6",
      ouml: "\xF6",
      ovbar: "\u233D",
      OverBar: "\u203E",
      OverBrace: "\u23DE",
      OverBracket: "\u23B4",
      OverParenthesis: "\u23DC",
      par: "\u2225",
      para: "\xB6",
      parallel: "\u2225",
      parsim: "\u2AF3",
      parsl: "\u2AFD",
      part: "\u2202",
      PartialD: "\u2202",
      Pcy: "\u041F",
      pcy: "\u043F",
      percnt: "%",
      period: ".",
      permil: "\u2030",
      perp: "\u22A5",
      pertenk: "\u2031",
      Pfr: "\u{1D513}",
      pfr: "\u{1D52D}",
      Phi: "\u03A6",
      phi: "\u03C6",
      phiv: "\u03D5",
      phmmat: "\u2133",
      phone: "\u260E",
      Pi: "\u03A0",
      pi: "\u03C0",
      pitchfork: "\u22D4",
      piv: "\u03D6",
      planck: "\u210F",
      planckh: "\u210E",
      plankv: "\u210F",
      plus: "+",
      plusacir: "\u2A23",
      plusb: "\u229E",
      pluscir: "\u2A22",
      plusdo: "\u2214",
      plusdu: "\u2A25",
      pluse: "\u2A72",
      PlusMinus: "\xB1",
      plusmn: "\xB1",
      plussim: "\u2A26",
      plustwo: "\u2A27",
      pm: "\xB1",
      Poincareplane: "\u210C",
      pointint: "\u2A15",
      Popf: "\u2119",
      popf: "\u{1D561}",
      pound: "\xA3",
      Pr: "\u2ABB",
      pr: "\u227A",
      prap: "\u2AB7",
      prcue: "\u227C",
      prE: "\u2AB3",
      pre: "\u2AAF",
      prec: "\u227A",
      precapprox: "\u2AB7",
      preccurlyeq: "\u227C",
      Precedes: "\u227A",
      PrecedesEqual: "\u2AAF",
      PrecedesSlantEqual: "\u227C",
      PrecedesTilde: "\u227E",
      preceq: "\u2AAF",
      precnapprox: "\u2AB9",
      precneqq: "\u2AB5",
      precnsim: "\u22E8",
      precsim: "\u227E",
      Prime: "\u2033",
      prime: "\u2032",
      primes: "\u2119",
      prnap: "\u2AB9",
      prnE: "\u2AB5",
      prnsim: "\u22E8",
      prod: "\u220F",
      Product: "\u220F",
      profalar: "\u232E",
      profline: "\u2312",
      profsurf: "\u2313",
      prop: "\u221D",
      Proportion: "\u2237",
      Proportional: "\u221D",
      propto: "\u221D",
      prsim: "\u227E",
      prurel: "\u22B0",
      Pscr: "\u{1D4AB}",
      pscr: "\u{1D4C5}",
      Psi: "\u03A8",
      psi: "\u03C8",
      puncsp: "\u2008",
      Qfr: "\u{1D514}",
      qfr: "\u{1D52E}",
      qint: "\u2A0C",
      Qopf: "\u211A",
      qopf: "\u{1D562}",
      qprime: "\u2057",
      Qscr: "\u{1D4AC}",
      qscr: "\u{1D4C6}",
      quaternions: "\u210D",
      quatint: "\u2A16",
      quest: "?",
      questeq: "\u225F",
      QUOT: '"',
      quot: '"',
      rAarr: "\u21DB",
      race: "\u223D\u0331",
      Racute: "\u0154",
      racute: "\u0155",
      radic: "\u221A",
      raemptyv: "\u29B3",
      Rang: "\u27EB",
      rang: "\u27E9",
      rangd: "\u2992",
      range: "\u29A5",
      rangle: "\u27E9",
      raquo: "\xBB",
      Rarr: "\u21A0",
      rArr: "\u21D2",
      rarr: "\u2192",
      rarrap: "\u2975",
      rarrb: "\u21E5",
      rarrbfs: "\u2920",
      rarrc: "\u2933",
      rarrfs: "\u291E",
      rarrhk: "\u21AA",
      rarrlp: "\u21AC",
      rarrpl: "\u2945",
      rarrsim: "\u2974",
      Rarrtl: "\u2916",
      rarrtl: "\u21A3",
      rarrw: "\u219D",
      rAtail: "\u291C",
      ratail: "\u291A",
      ratio: "\u2236",
      rationals: "\u211A",
      RBarr: "\u2910",
      rBarr: "\u290F",
      rbarr: "\u290D",
      rbbrk: "\u2773",
      rbrace: "}",
      rbrack: "]",
      rbrke: "\u298C",
      rbrksld: "\u298E",
      rbrkslu: "\u2990",
      Rcaron: "\u0158",
      rcaron: "\u0159",
      Rcedil: "\u0156",
      rcedil: "\u0157",
      rceil: "\u2309",
      rcub: "}",
      Rcy: "\u0420",
      rcy: "\u0440",
      rdca: "\u2937",
      rdldhar: "\u2969",
      rdquo: "\u201D",
      rdquor: "\u201D",
      rdsh: "\u21B3",
      Re: "\u211C",
      real: "\u211C",
      realine: "\u211B",
      realpart: "\u211C",
      reals: "\u211D",
      rect: "\u25AD",
      REG: "\xAE",
      reg: "\xAE",
      ReverseElement: "\u220B",
      ReverseEquilibrium: "\u21CB",
      ReverseUpEquilibrium: "\u296F",
      rfisht: "\u297D",
      rfloor: "\u230B",
      Rfr: "\u211C",
      rfr: "\u{1D52F}",
      rHar: "\u2964",
      rhard: "\u21C1",
      rharu: "\u21C0",
      rharul: "\u296C",
      Rho: "\u03A1",
      rho: "\u03C1",
      rhov: "\u03F1",
      RightAngleBracket: "\u27E9",
      RightArrow: "\u2192",
      Rightarrow: "\u21D2",
      rightarrow: "\u2192",
      RightArrowBar: "\u21E5",
      RightArrowLeftArrow: "\u21C4",
      rightarrowtail: "\u21A3",
      RightCeiling: "\u2309",
      RightDoubleBracket: "\u27E7",
      RightDownTeeVector: "\u295D",
      RightDownVector: "\u21C2",
      RightDownVectorBar: "\u2955",
      RightFloor: "\u230B",
      rightharpoondown: "\u21C1",
      rightharpoonup: "\u21C0",
      rightleftarrows: "\u21C4",
      rightleftharpoons: "\u21CC",
      rightrightarrows: "\u21C9",
      rightsquigarrow: "\u219D",
      RightTee: "\u22A2",
      RightTeeArrow: "\u21A6",
      RightTeeVector: "\u295B",
      rightthreetimes: "\u22CC",
      RightTriangle: "\u22B3",
      RightTriangleBar: "\u29D0",
      RightTriangleEqual: "\u22B5",
      RightUpDownVector: "\u294F",
      RightUpTeeVector: "\u295C",
      RightUpVector: "\u21BE",
      RightUpVectorBar: "\u2954",
      RightVector: "\u21C0",
      RightVectorBar: "\u2953",
      ring: "\u02DA",
      risingdotseq: "\u2253",
      rlarr: "\u21C4",
      rlhar: "\u21CC",
      rlm: "\u200F",
      rmoust: "\u23B1",
      rmoustache: "\u23B1",
      rnmid: "\u2AEE",
      roang: "\u27ED",
      roarr: "\u21FE",
      robrk: "\u27E7",
      ropar: "\u2986",
      Ropf: "\u211D",
      ropf: "\u{1D563}",
      roplus: "\u2A2E",
      rotimes: "\u2A35",
      RoundImplies: "\u2970",
      rpar: ")",
      rpargt: "\u2994",
      rppolint: "\u2A12",
      rrarr: "\u21C9",
      Rrightarrow: "\u21DB",
      rsaquo: "\u203A",
      Rscr: "\u211B",
      rscr: "\u{1D4C7}",
      Rsh: "\u21B1",
      rsh: "\u21B1",
      rsqb: "]",
      rsquo: "\u2019",
      rsquor: "\u2019",
      rthree: "\u22CC",
      rtimes: "\u22CA",
      rtri: "\u25B9",
      rtrie: "\u22B5",
      rtrif: "\u25B8",
      rtriltri: "\u29CE",
      RuleDelayed: "\u29F4",
      ruluhar: "\u2968",
      rx: "\u211E",
      Sacute: "\u015A",
      sacute: "\u015B",
      sbquo: "\u201A",
      Sc: "\u2ABC",
      sc: "\u227B",
      scap: "\u2AB8",
      Scaron: "\u0160",
      scaron: "\u0161",
      sccue: "\u227D",
      scE: "\u2AB4",
      sce: "\u2AB0",
      Scedil: "\u015E",
      scedil: "\u015F",
      Scirc: "\u015C",
      scirc: "\u015D",
      scnap: "\u2ABA",
      scnE: "\u2AB6",
      scnsim: "\u22E9",
      scpolint: "\u2A13",
      scsim: "\u227F",
      Scy: "\u0421",
      scy: "\u0441",
      sdot: "\u22C5",
      sdotb: "\u22A1",
      sdote: "\u2A66",
      searhk: "\u2925",
      seArr: "\u21D8",
      searr: "\u2198",
      searrow: "\u2198",
      sect: "\xA7",
      semi: ";",
      seswar: "\u2929",
      setminus: "\u2216",
      setmn: "\u2216",
      sext: "\u2736",
      Sfr: "\u{1D516}",
      sfr: "\u{1D530}",
      sfrown: "\u2322",
      sharp: "\u266F",
      SHCHcy: "\u0429",
      shchcy: "\u0449",
      SHcy: "\u0428",
      shcy: "\u0448",
      ShortDownArrow: "\u2193",
      ShortLeftArrow: "\u2190",
      shortmid: "\u2223",
      shortparallel: "\u2225",
      ShortRightArrow: "\u2192",
      ShortUpArrow: "\u2191",
      shy: "\xAD",
      Sigma: "\u03A3",
      sigma: "\u03C3",
      sigmaf: "\u03C2",
      sigmav: "\u03C2",
      sim: "\u223C",
      simdot: "\u2A6A",
      sime: "\u2243",
      simeq: "\u2243",
      simg: "\u2A9E",
      simgE: "\u2AA0",
      siml: "\u2A9D",
      simlE: "\u2A9F",
      simne: "\u2246",
      simplus: "\u2A24",
      simrarr: "\u2972",
      slarr: "\u2190",
      SmallCircle: "\u2218",
      smallsetminus: "\u2216",
      smashp: "\u2A33",
      smeparsl: "\u29E4",
      smid: "\u2223",
      smile: "\u2323",
      smt: "\u2AAA",
      smte: "\u2AAC",
      smtes: "\u2AAC\uFE00",
      SOFTcy: "\u042C",
      softcy: "\u044C",
      sol: "/",
      solb: "\u29C4",
      solbar: "\u233F",
      Sopf: "\u{1D54A}",
      sopf: "\u{1D564}",
      spades: "\u2660",
      spadesuit: "\u2660",
      spar: "\u2225",
      sqcap: "\u2293",
      sqcaps: "\u2293\uFE00",
      sqcup: "\u2294",
      sqcups: "\u2294\uFE00",
      Sqrt: "\u221A",
      sqsub: "\u228F",
      sqsube: "\u2291",
      sqsubset: "\u228F",
      sqsubseteq: "\u2291",
      sqsup: "\u2290",
      sqsupe: "\u2292",
      sqsupset: "\u2290",
      sqsupseteq: "\u2292",
      squ: "\u25A1",
      Square: "\u25A1",
      square: "\u25A1",
      SquareIntersection: "\u2293",
      SquareSubset: "\u228F",
      SquareSubsetEqual: "\u2291",
      SquareSuperset: "\u2290",
      SquareSupersetEqual: "\u2292",
      SquareUnion: "\u2294",
      squarf: "\u25AA",
      squf: "\u25AA",
      srarr: "\u2192",
      Sscr: "\u{1D4AE}",
      sscr: "\u{1D4C8}",
      ssetmn: "\u2216",
      ssmile: "\u2323",
      sstarf: "\u22C6",
      Star: "\u22C6",
      star: "\u2606",
      starf: "\u2605",
      straightepsilon: "\u03F5",
      straightphi: "\u03D5",
      strns: "\xAF",
      Sub: "\u22D0",
      sub: "\u2282",
      subdot: "\u2ABD",
      subE: "\u2AC5",
      sube: "\u2286",
      subedot: "\u2AC3",
      submult: "\u2AC1",
      subnE: "\u2ACB",
      subne: "\u228A",
      subplus: "\u2ABF",
      subrarr: "\u2979",
      Subset: "\u22D0",
      subset: "\u2282",
      subseteq: "\u2286",
      subseteqq: "\u2AC5",
      SubsetEqual: "\u2286",
      subsetneq: "\u228A",
      subsetneqq: "\u2ACB",
      subsim: "\u2AC7",
      subsub: "\u2AD5",
      subsup: "\u2AD3",
      succ: "\u227B",
      succapprox: "\u2AB8",
      succcurlyeq: "\u227D",
      Succeeds: "\u227B",
      SucceedsEqual: "\u2AB0",
      SucceedsSlantEqual: "\u227D",
      SucceedsTilde: "\u227F",
      succeq: "\u2AB0",
      succnapprox: "\u2ABA",
      succneqq: "\u2AB6",
      succnsim: "\u22E9",
      succsim: "\u227F",
      SuchThat: "\u220B",
      Sum: "\u2211",
      sum: "\u2211",
      sung: "\u266A",
      Sup: "\u22D1",
      sup: "\u2283",
      sup1: "\xB9",
      sup2: "\xB2",
      sup3: "\xB3",
      supdot: "\u2ABE",
      supdsub: "\u2AD8",
      supE: "\u2AC6",
      supe: "\u2287",
      supedot: "\u2AC4",
      Superset: "\u2283",
      SupersetEqual: "\u2287",
      suphsol: "\u27C9",
      suphsub: "\u2AD7",
      suplarr: "\u297B",
      supmult: "\u2AC2",
      supnE: "\u2ACC",
      supne: "\u228B",
      supplus: "\u2AC0",
      Supset: "\u22D1",
      supset: "\u2283",
      supseteq: "\u2287",
      supseteqq: "\u2AC6",
      supsetneq: "\u228B",
      supsetneqq: "\u2ACC",
      supsim: "\u2AC8",
      supsub: "\u2AD4",
      supsup: "\u2AD6",
      swarhk: "\u2926",
      swArr: "\u21D9",
      swarr: "\u2199",
      swarrow: "\u2199",
      swnwar: "\u292A",
      szlig: "\xDF",
      Tab: "	",
      target: "\u2316",
      Tau: "\u03A4",
      tau: "\u03C4",
      tbrk: "\u23B4",
      Tcaron: "\u0164",
      tcaron: "\u0165",
      Tcedil: "\u0162",
      tcedil: "\u0163",
      Tcy: "\u0422",
      tcy: "\u0442",
      tdot: "\u20DB",
      telrec: "\u2315",
      Tfr: "\u{1D517}",
      tfr: "\u{1D531}",
      there4: "\u2234",
      Therefore: "\u2234",
      therefore: "\u2234",
      Theta: "\u0398",
      theta: "\u03B8",
      thetasym: "\u03D1",
      thetav: "\u03D1",
      thickapprox: "\u2248",
      thicksim: "\u223C",
      ThickSpace: "\u205F\u200A",
      thinsp: "\u2009",
      ThinSpace: "\u2009",
      thkap: "\u2248",
      thksim: "\u223C",
      THORN: "\xDE",
      thorn: "\xFE",
      Tilde: "\u223C",
      tilde: "\u02DC",
      TildeEqual: "\u2243",
      TildeFullEqual: "\u2245",
      TildeTilde: "\u2248",
      times: "\xD7",
      timesb: "\u22A0",
      timesbar: "\u2A31",
      timesd: "\u2A30",
      tint: "\u222D",
      toea: "\u2928",
      top: "\u22A4",
      topbot: "\u2336",
      topcir: "\u2AF1",
      Topf: "\u{1D54B}",
      topf: "\u{1D565}",
      topfork: "\u2ADA",
      tosa: "\u2929",
      tprime: "\u2034",
      TRADE: "\u2122",
      trade: "\u2122",
      triangle: "\u25B5",
      triangledown: "\u25BF",
      triangleleft: "\u25C3",
      trianglelefteq: "\u22B4",
      triangleq: "\u225C",
      triangleright: "\u25B9",
      trianglerighteq: "\u22B5",
      tridot: "\u25EC",
      trie: "\u225C",
      triminus: "\u2A3A",
      TripleDot: "\u20DB",
      triplus: "\u2A39",
      trisb: "\u29CD",
      tritime: "\u2A3B",
      trpezium: "\u23E2",
      Tscr: "\u{1D4AF}",
      tscr: "\u{1D4C9}",
      TScy: "\u0426",
      tscy: "\u0446",
      TSHcy: "\u040B",
      tshcy: "\u045B",
      Tstrok: "\u0166",
      tstrok: "\u0167",
      twixt: "\u226C",
      twoheadleftarrow: "\u219E",
      twoheadrightarrow: "\u21A0",
      Uacute: "\xDA",
      uacute: "\xFA",
      Uarr: "\u219F",
      uArr: "\u21D1",
      uarr: "\u2191",
      Uarrocir: "\u2949",
      Ubrcy: "\u040E",
      ubrcy: "\u045E",
      Ubreve: "\u016C",
      ubreve: "\u016D",
      Ucirc: "\xDB",
      ucirc: "\xFB",
      Ucy: "\u0423",
      ucy: "\u0443",
      udarr: "\u21C5",
      Udblac: "\u0170",
      udblac: "\u0171",
      udhar: "\u296E",
      ufisht: "\u297E",
      Ufr: "\u{1D518}",
      ufr: "\u{1D532}",
      Ugrave: "\xD9",
      ugrave: "\xF9",
      uHar: "\u2963",
      uharl: "\u21BF",
      uharr: "\u21BE",
      uhblk: "\u2580",
      ulcorn: "\u231C",
      ulcorner: "\u231C",
      ulcrop: "\u230F",
      ultri: "\u25F8",
      Umacr: "\u016A",
      umacr: "\u016B",
      uml: "\xA8",
      UnderBar: "_",
      UnderBrace: "\u23DF",
      UnderBracket: "\u23B5",
      UnderParenthesis: "\u23DD",
      Union: "\u22C3",
      UnionPlus: "\u228E",
      Uogon: "\u0172",
      uogon: "\u0173",
      Uopf: "\u{1D54C}",
      uopf: "\u{1D566}",
      UpArrow: "\u2191",
      Uparrow: "\u21D1",
      uparrow: "\u2191",
      UpArrowBar: "\u2912",
      UpArrowDownArrow: "\u21C5",
      UpDownArrow: "\u2195",
      Updownarrow: "\u21D5",
      updownarrow: "\u2195",
      UpEquilibrium: "\u296E",
      upharpoonleft: "\u21BF",
      upharpoonright: "\u21BE",
      uplus: "\u228E",
      UpperLeftArrow: "\u2196",
      UpperRightArrow: "\u2197",
      Upsi: "\u03D2",
      upsi: "\u03C5",
      upsih: "\u03D2",
      Upsilon: "\u03A5",
      upsilon: "\u03C5",
      UpTee: "\u22A5",
      UpTeeArrow: "\u21A5",
      upuparrows: "\u21C8",
      urcorn: "\u231D",
      urcorner: "\u231D",
      urcrop: "\u230E",
      Uring: "\u016E",
      uring: "\u016F",
      urtri: "\u25F9",
      Uscr: "\u{1D4B0}",
      uscr: "\u{1D4CA}",
      utdot: "\u22F0",
      Utilde: "\u0168",
      utilde: "\u0169",
      utri: "\u25B5",
      utrif: "\u25B4",
      uuarr: "\u21C8",
      Uuml: "\xDC",
      uuml: "\xFC",
      uwangle: "\u29A7",
      vangrt: "\u299C",
      varepsilon: "\u03F5",
      varkappa: "\u03F0",
      varnothing: "\u2205",
      varphi: "\u03D5",
      varpi: "\u03D6",
      varpropto: "\u221D",
      vArr: "\u21D5",
      varr: "\u2195",
      varrho: "\u03F1",
      varsigma: "\u03C2",
      varsubsetneq: "\u228A\uFE00",
      varsubsetneqq: "\u2ACB\uFE00",
      varsupsetneq: "\u228B\uFE00",
      varsupsetneqq: "\u2ACC\uFE00",
      vartheta: "\u03D1",
      vartriangleleft: "\u22B2",
      vartriangleright: "\u22B3",
      Vbar: "\u2AEB",
      vBar: "\u2AE8",
      vBarv: "\u2AE9",
      Vcy: "\u0412",
      vcy: "\u0432",
      VDash: "\u22AB",
      Vdash: "\u22A9",
      vDash: "\u22A8",
      vdash: "\u22A2",
      Vdashl: "\u2AE6",
      Vee: "\u22C1",
      vee: "\u2228",
      veebar: "\u22BB",
      veeeq: "\u225A",
      vellip: "\u22EE",
      Verbar: "\u2016",
      verbar: "|",
      Vert: "\u2016",
      vert: "|",
      VerticalBar: "\u2223",
      VerticalLine: "|",
      VerticalSeparator: "\u2758",
      VerticalTilde: "\u2240",
      VeryThinSpace: "\u200A",
      Vfr: "\u{1D519}",
      vfr: "\u{1D533}",
      vltri: "\u22B2",
      vnsub: "\u2282\u20D2",
      vnsup: "\u2283\u20D2",
      Vopf: "\u{1D54D}",
      vopf: "\u{1D567}",
      vprop: "\u221D",
      vrtri: "\u22B3",
      Vscr: "\u{1D4B1}",
      vscr: "\u{1D4CB}",
      vsubnE: "\u2ACB\uFE00",
      vsubne: "\u228A\uFE00",
      vsupnE: "\u2ACC\uFE00",
      vsupne: "\u228B\uFE00",
      Vvdash: "\u22AA",
      vzigzag: "\u299A",
      Wcirc: "\u0174",
      wcirc: "\u0175",
      wedbar: "\u2A5F",
      Wedge: "\u22C0",
      wedge: "\u2227",
      wedgeq: "\u2259",
      weierp: "\u2118",
      Wfr: "\u{1D51A}",
      wfr: "\u{1D534}",
      Wopf: "\u{1D54E}",
      wopf: "\u{1D568}",
      wp: "\u2118",
      wr: "\u2240",
      wreath: "\u2240",
      Wscr: "\u{1D4B2}",
      wscr: "\u{1D4CC}",
      xcap: "\u22C2",
      xcirc: "\u25EF",
      xcup: "\u22C3",
      xdtri: "\u25BD",
      Xfr: "\u{1D51B}",
      xfr: "\u{1D535}",
      xhArr: "\u27FA",
      xharr: "\u27F7",
      Xi: "\u039E",
      xi: "\u03BE",
      xlArr: "\u27F8",
      xlarr: "\u27F5",
      xmap: "\u27FC",
      xnis: "\u22FB",
      xodot: "\u2A00",
      Xopf: "\u{1D54F}",
      xopf: "\u{1D569}",
      xoplus: "\u2A01",
      xotime: "\u2A02",
      xrArr: "\u27F9",
      xrarr: "\u27F6",
      Xscr: "\u{1D4B3}",
      xscr: "\u{1D4CD}",
      xsqcup: "\u2A06",
      xuplus: "\u2A04",
      xutri: "\u25B3",
      xvee: "\u22C1",
      xwedge: "\u22C0",
      Yacute: "\xDD",
      yacute: "\xFD",
      YAcy: "\u042F",
      yacy: "\u044F",
      Ycirc: "\u0176",
      ycirc: "\u0177",
      Ycy: "\u042B",
      ycy: "\u044B",
      yen: "\xA5",
      Yfr: "\u{1D51C}",
      yfr: "\u{1D536}",
      YIcy: "\u0407",
      yicy: "\u0457",
      Yopf: "\u{1D550}",
      yopf: "\u{1D56A}",
      Yscr: "\u{1D4B4}",
      yscr: "\u{1D4CE}",
      YUcy: "\u042E",
      yucy: "\u044E",
      Yuml: "\u0178",
      yuml: "\xFF",
      Zacute: "\u0179",
      zacute: "\u017A",
      Zcaron: "\u017D",
      zcaron: "\u017E",
      Zcy: "\u0417",
      zcy: "\u0437",
      Zdot: "\u017B",
      zdot: "\u017C",
      zeetrf: "\u2128",
      ZeroWidthSpace: "\u200B",
      Zeta: "\u0396",
      zeta: "\u03B6",
      Zfr: "\u2128",
      zfr: "\u{1D537}",
      ZHcy: "\u0416",
      zhcy: "\u0436",
      zigrarr: "\u21DD",
      Zopf: "\u2124",
      zopf: "\u{1D56B}",
      Zscr: "\u{1D4B5}",
      zscr: "\u{1D4CF}",
      zwj: "\u200D",
      zwnj: "\u200C"
    });
    exports.entityMap = exports.HTML_ENTITIES;
  }
});

// node_modules/@xmldom/xmldom/lib/sax.js
var require_sax = __commonJS({
  "node_modules/@xmldom/xmldom/lib/sax.js"(exports) {
    "use strict";
    var conventions = require_conventions();
    var g = require_grammar();
    var errors = require_errors();
    var isHTMLEscapableRawTextElement = conventions.isHTMLEscapableRawTextElement;
    var isHTMLMimeType = conventions.isHTMLMimeType;
    var isHTMLRawTextElement = conventions.isHTMLRawTextElement;
    var hasOwn = conventions.hasOwn;
    var NAMESPACE = conventions.NAMESPACE;
    var ParseError = errors.ParseError;
    var DOMException = errors.DOMException;
    var S_TAG = 0;
    var S_ATTR = 1;
    var S_ATTR_SPACE = 2;
    var S_EQ = 3;
    var S_ATTR_NOQUOT_VALUE = 4;
    var S_ATTR_END = 5;
    var S_TAG_SPACE = 6;
    var S_TAG_CLOSE = 7;
    function XMLReader() {
    }
    XMLReader.prototype = {
      parse: function(source, defaultNSMap, entityMap) {
        var domBuilder = this.domBuilder;
        domBuilder.startDocument();
        _copy(defaultNSMap, defaultNSMap = /* @__PURE__ */ Object.create(null));
        parse(source, defaultNSMap, entityMap, domBuilder, this.errorHandler);
        domBuilder.endDocument();
      }
    };
    var ENTITY_REG = /&#?\w+;?/g;
    function parse(source, defaultNSMapCopy, entityMap, domBuilder, errorHandler) {
      var isHTML = isHTMLMimeType(domBuilder.mimeType);
      if (source.indexOf(g.UNICODE_REPLACEMENT_CHARACTER) >= 0) {
        errorHandler.warning("Unicode replacement character detected, source encoding issues?");
      }
      function fixedFromCharCode(code) {
        if (code > 65535) {
          code -= 65536;
          var surrogate1 = 55296 + (code >> 10), surrogate2 = 56320 + (code & 1023);
          return String.fromCharCode(surrogate1, surrogate2);
        } else {
          return String.fromCharCode(code);
        }
      }
      function entityReplacer(a2) {
        var complete = a2[a2.length - 1] === ";" ? a2 : a2 + ";";
        if (!isHTML && complete !== a2) {
          errorHandler.error("EntityRef: expecting ;");
          return a2;
        }
        var match = g.Reference.exec(complete);
        if (!match || match[0].length !== complete.length) {
          errorHandler.error("entity not matching Reference production: " + a2);
          return a2;
        }
        var k = complete.slice(1, -1);
        if (hasOwn(entityMap, k)) {
          return entityMap[k];
        } else if (k.charAt(0) === "#") {
          return fixedFromCharCode(parseInt(k.substring(1).replace("x", "0x")));
        } else {
          errorHandler.error("entity not found:" + a2);
          return a2;
        }
      }
      function appendText(end2) {
        if (end2 > start) {
          var xt = source.substring(start, end2).replace(ENTITY_REG, entityReplacer);
          locator && position(start);
          domBuilder.characters(xt, 0, end2 - start);
          start = end2;
        }
      }
      var lineStart = 0;
      var lineEnd = 0;
      var linePattern = /\r\n?|\n|$/g;
      var locator = domBuilder.locator;
      function position(p2, m) {
        while (p2 >= lineEnd && (m = linePattern.exec(source))) {
          lineStart = lineEnd;
          lineEnd = m.index + m[0].length;
          locator.lineNumber++;
        }
        locator.columnNumber = p2 - lineStart + 1;
      }
      var parseStack = [{ currentNSMap: defaultNSMapCopy }];
      var unclosedTags = [];
      var start = 0;
      while (true) {
        try {
          var tagStart = source.indexOf("<", start);
          if (tagStart < 0) {
            if (!isHTML && unclosedTags.length > 0) {
              return errorHandler.fatalError("unclosed xml tag(s): " + unclosedTags.join(", "));
            }
            if (!source.substring(start).match(/^\s*$/)) {
              var doc = domBuilder.doc;
              var text = doc.createTextNode(source.substring(start));
              if (doc.documentElement) {
                return errorHandler.error("Extra content at the end of the document");
              }
              doc.appendChild(text);
              domBuilder.currentElement = text;
            }
            return;
          }
          if (tagStart > start) {
            var fromSource = source.substring(start, tagStart);
            if (!isHTML && unclosedTags.length === 0) {
              fromSource = fromSource.replace(new RegExp(g.S_OPT.source, "g"), "");
              fromSource && errorHandler.error("Unexpected content outside root element: '" + fromSource + "'");
            }
            appendText(tagStart);
          }
          switch (source.charAt(tagStart + 1)) {
            case "/":
              var end = source.indexOf(">", tagStart + 2);
              var tagNameRaw = source.substring(tagStart + 2, end > 0 ? end : void 0);
              if (!tagNameRaw) {
                return errorHandler.fatalError("end tag name missing");
              }
              var endTagNameStrict = g.reg("^", g.QName_group, g.S_OPT, "$");
              var tagNameMatch = end > 0 && endTagNameStrict.exec(tagNameRaw);
              if (!tagNameMatch) {
                var leadingTagNameMatch = end > 0 && g.reg("^", g.QName_group).exec(tagNameRaw);
                if (isHTML && leadingTagNameMatch) {
                  errorHandler.warning('end tag name contains invalid trailing characters: "' + tagNameRaw + '"');
                  tagNameMatch = leadingTagNameMatch;
                } else if (
                  // Backward compatibility, remove this whole `else if` arm in the next breaking release
                  // (XML then falls through to the `fatalError` below, for a clean mode split: XML fatal,
                  // HTML warning). A valid end-tag name followed by a line break and trailing content was
                  // silently accepted while `reg` still used the `m` flag; re-adding `m` here matches exactly
                  // those inputs, kept recoverable and reported.
                  leadingTagNameMatch && new RegExp(endTagNameStrict.source, endTagNameStrict.flags + "m").test(tagNameRaw)
                ) {
                  errorHandler.error('end tag name is followed by a line break and trailing content: "' + tagNameRaw + '"');
                  tagNameMatch = leadingTagNameMatch;
                } else {
                  return errorHandler.fatalError('end tag name contains invalid characters: "' + tagNameRaw + '"');
                }
              }
              if (!domBuilder.currentElement && !domBuilder.doc.documentElement) {
                return;
              }
              var currentTagName = unclosedTags[unclosedTags.length - 1] || domBuilder.currentElement.tagName || domBuilder.doc.documentElement.tagName || "";
              if (currentTagName !== tagNameMatch[1]) {
                var tagNameLower = tagNameMatch[1].toLowerCase();
                if (!isHTML || currentTagName.toLowerCase() !== tagNameLower) {
                  return errorHandler.fatalError('Opening and ending tag mismatch: "' + currentTagName + '" != "' + tagNameRaw + '"');
                }
              }
              var config = parseStack.pop();
              unclosedTags.pop();
              var localNSMap = config.localNSMap;
              domBuilder.endElement(config.uri, config.localName, currentTagName);
              if (localNSMap) {
                for (var prefix in localNSMap) {
                  if (hasOwn(localNSMap, prefix)) {
                    domBuilder.endPrefixMapping(prefix);
                  }
                }
              }
              end++;
              break;
            // end element
            case "?":
              locator && position(tagStart);
              end = parseProcessingInstruction(source, tagStart, domBuilder, errorHandler);
              break;
            case "!":
              locator && position(tagStart);
              end = parseDoctypeCommentOrCData(source, tagStart, domBuilder, errorHandler, isHTML);
              break;
            default:
              locator && position(tagStart);
              var el = new ElementAttributes();
              var currentNSMap = parseStack[parseStack.length - 1].currentNSMap;
              var end = parseElementStartPart(source, tagStart, el, currentNSMap, entityReplacer, errorHandler, isHTML);
              var len = el.length;
              if (!el.closed) {
                if (isHTML && conventions.isHTMLVoidElement(el.tagName)) {
                  el.closed = true;
                } else {
                  unclosedTags.push(el.tagName);
                }
              }
              if (locator && len) {
                var locator2 = copyLocator(locator, {});
                for (var i = 0; i < len; i++) {
                  var a = el[i];
                  position(a.offset);
                  a.locator = copyLocator(locator, {});
                }
                domBuilder.locator = locator2;
                if (appendElement(el, domBuilder, currentNSMap)) {
                  parseStack.push(el);
                }
                domBuilder.locator = locator;
              } else {
                if (appendElement(el, domBuilder, currentNSMap)) {
                  parseStack.push(el);
                }
              }
              if (isHTML && !el.closed) {
                end = parseHtmlSpecialContent(source, end, el.tagName, entityReplacer, domBuilder);
              } else {
                end++;
              }
          }
        } catch (e) {
          if (e instanceof ParseError) {
            throw e;
          } else if (e instanceof DOMException) {
            return errorHandler.fatalError("Error constructing the DOM: " + e.name + ": " + e.message, e);
          }
          errorHandler.error("element parse error: " + e);
          end = -1;
        }
        if (end > start) {
          start = end;
        } else {
          appendText(Math.max(tagStart, start) + 1);
        }
      }
    }
    function copyLocator(f, t) {
      t.lineNumber = f.lineNumber;
      t.columnNumber = f.columnNumber;
      return t;
    }
    function parseElementStartPart(source, start, el, currentNSMap, entityReplacer, errorHandler, isHTML) {
      function addAttribute(qname, value2, startIndex) {
        if (hasOwn(el.attributeNames, qname)) {
          return errorHandler.fatalError("Attribute " + qname + " redefined");
        }
        if (!isHTML && value2.indexOf("<") >= 0) {
          return errorHandler.fatalError("Unescaped '<' not allowed in attributes values");
        }
        el.addValue(
          qname,
          // @see https://www.w3.org/TR/xml/#AVNormalize
          // since the xmldom sax parser does not "interpret" DTD the following is not implemented:
          // - recursive replacement of (DTD) entity references
          // - trimming and collapsing multiple spaces into a single one for attributes that are not of type CDATA
          value2.replace(/[\t\n\r]/g, " ").replace(ENTITY_REG, entityReplacer),
          startIndex
        );
      }
      var attrName;
      var value;
      var p2 = ++start;
      var s = S_TAG;
      while (true) {
        var c2 = source.charAt(p2);
        if (s === S_TAG && c2 === "<") {
          throw new Error("unexpected < in tag name: " + source.slice(start, p2));
        }
        switch (c2) {
          case "=":
            if (s === S_ATTR) {
              attrName = source.slice(start, p2);
              s = S_EQ;
            } else if (s === S_ATTR_SPACE) {
              s = S_EQ;
            } else {
              throw new Error("attribute equal must after attrName");
            }
            break;
          case "'":
          case '"':
            if (s === S_EQ || s === S_ATTR) {
              if (s === S_ATTR) {
                errorHandler.warning('attribute value must after "="');
                attrName = source.slice(start, p2);
              }
              start = p2 + 1;
              p2 = source.indexOf(c2, start);
              if (p2 > 0) {
                value = source.slice(start, p2);
                addAttribute(attrName, value, start - 1);
                s = S_ATTR_END;
              } else {
                throw new Error("attribute value no end '" + c2 + "' match");
              }
            } else if (s == S_ATTR_NOQUOT_VALUE) {
              value = source.slice(start, p2);
              addAttribute(attrName, value, start);
              errorHandler.warning('attribute "' + attrName + '" missed start quot(' + c2 + ")!!");
              start = p2 + 1;
              s = S_ATTR_END;
            } else {
              throw new Error('attribute value must after "="');
            }
            break;
          case "/":
            switch (s) {
              case S_TAG:
                el.setTagName(source.slice(start, p2));
              case S_ATTR_END:
              case S_TAG_SPACE:
              case S_TAG_CLOSE:
                s = S_TAG_CLOSE;
                el.closed = true;
              case S_ATTR_NOQUOT_VALUE:
              case S_ATTR:
                break;
              case S_ATTR_SPACE:
                el.closed = true;
                break;
              //case S_EQ:
              default:
                throw new Error("attribute invalid close char('/')");
            }
            break;
          case "":
            errorHandler.error("unexpected end of input");
            if (s == S_TAG) {
              el.setTagName(source.slice(start, p2));
            }
            return p2;
          case ">":
            switch (s) {
              case S_TAG:
                el.setTagName(source.slice(start, p2));
              case S_ATTR_END:
              case S_TAG_SPACE:
              case S_TAG_CLOSE:
                break;
              //normal
              case S_ATTR_NOQUOT_VALUE:
              //Compatible state
              case S_ATTR:
                value = source.slice(start, p2);
                if (value.slice(-1) === "/") {
                  el.closed = true;
                  value = value.slice(0, -1);
                }
              case S_ATTR_SPACE:
                if (s === S_ATTR_SPACE) {
                  value = attrName;
                }
                if (s == S_ATTR_NOQUOT_VALUE) {
                  errorHandler.warning('attribute "' + value + '" missed quot(")!');
                  addAttribute(attrName, value, start);
                } else {
                  if (!isHTML) {
                    errorHandler.warning('attribute "' + value + '" missed value!! "' + value + '" instead!!');
                  }
                  addAttribute(value, value, start);
                }
                break;
              case S_EQ:
                if (!isHTML) {
                  return errorHandler.fatalError(`AttValue: ' or " expected`);
                }
            }
            return p2;
          /*xml space '\x20' | #x9 | #xD | #xA; */
          case "\x80":
            c2 = " ";
          default:
            if (c2 <= " ") {
              switch (s) {
                case S_TAG:
                  el.setTagName(source.slice(start, p2));
                  s = S_TAG_SPACE;
                  break;
                case S_ATTR:
                  attrName = source.slice(start, p2);
                  s = S_ATTR_SPACE;
                  break;
                case S_ATTR_NOQUOT_VALUE:
                  var value = source.slice(start, p2);
                  errorHandler.warning('attribute "' + value + '" missed quot(")!!');
                  addAttribute(attrName, value, start);
                case S_ATTR_END:
                  s = S_TAG_SPACE;
                  break;
              }
            } else {
              switch (s) {
                //case S_TAG:void();break;
                //case S_ATTR:void();break;
                //case S_ATTR_NOQUOT_VALUE:void();break;
                case S_ATTR_SPACE:
                  if (!isHTML) {
                    errorHandler.warning('attribute "' + attrName + '" missed value!! "' + attrName + '" instead2!!');
                  }
                  addAttribute(attrName, attrName, start);
                  start = p2;
                  s = S_ATTR;
                  break;
                case S_ATTR_END:
                  errorHandler.warning('attribute space is required"' + attrName + '"!!');
                case S_TAG_SPACE:
                  s = S_ATTR;
                  start = p2;
                  break;
                case S_EQ:
                  s = S_ATTR_NOQUOT_VALUE;
                  start = p2;
                  break;
                case S_TAG_CLOSE:
                  throw new Error("elements closed character '/' and '>' must be connected to");
              }
            }
        }
        p2++;
      }
    }
    function appendElement(el, domBuilder, currentNSMap) {
      var tagName = el.tagName;
      var localNSMap = null;
      var i = el.length;
      while (i--) {
        var a = el[i];
        var qName = a.qName;
        var value = a.value;
        var nsp = qName.indexOf(":");
        if (nsp > 0) {
          var prefix = a.prefix = qName.slice(0, nsp);
          var localName = qName.slice(nsp + 1);
          var nsPrefix = prefix === "xmlns" && localName;
        } else {
          localName = qName;
          prefix = null;
          nsPrefix = qName === "xmlns" && "";
        }
        a.localName = localName;
        if (nsPrefix !== false) {
          if (localNSMap == null) {
            localNSMap = /* @__PURE__ */ Object.create(null);
            currentNSMap = Object.create(currentNSMap);
          }
          currentNSMap[nsPrefix] = localNSMap[nsPrefix] = value;
          a.uri = NAMESPACE.XMLNS;
          domBuilder.startPrefixMapping(nsPrefix, value);
        }
      }
      var i = el.length;
      while (i--) {
        a = el[i];
        if (a.prefix) {
          if (a.prefix === "xml") {
            a.uri = NAMESPACE.XML;
          }
          if (a.prefix !== "xmlns") {
            a.uri = currentNSMap[a.prefix];
          }
        }
      }
      var nsp = tagName.indexOf(":");
      if (nsp > 0) {
        prefix = el.prefix = tagName.slice(0, nsp);
        localName = el.localName = tagName.slice(nsp + 1);
      } else {
        prefix = null;
        localName = el.localName = tagName;
      }
      var ns = el.uri = currentNSMap[prefix || ""];
      domBuilder.startElement(ns, localName, tagName, el);
      if (el.closed) {
        domBuilder.endElement(ns, localName, tagName);
        if (localNSMap) {
          for (prefix in localNSMap) {
            if (hasOwn(localNSMap, prefix)) {
              domBuilder.endPrefixMapping(prefix);
            }
          }
        }
      } else {
        el.currentNSMap = currentNSMap;
        el.localNSMap = localNSMap;
        return true;
      }
    }
    function parseHtmlSpecialContent(source, elStartEnd, tagName, entityReplacer, domBuilder) {
      var isEscapableRaw = isHTMLEscapableRawTextElement(tagName);
      if (isEscapableRaw || isHTMLRawTextElement(tagName)) {
        var closeTag = new RegExp("</" + tagName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ">", "ig");
        closeTag.lastIndex = elStartEnd;
        var match = closeTag.exec(source);
        var elEndStart = match ? match.index : -1;
        if (elEndStart < 0) {
          return elStartEnd + 1;
        }
        var text = source.substring(elStartEnd + 1, elEndStart);
        if (isEscapableRaw) {
          text = text.replace(ENTITY_REG, entityReplacer);
        }
        domBuilder.characters(text, 0, text.length);
        return elEndStart;
      }
      return elStartEnd + 1;
    }
    function _copy(source, target) {
      for (var n in source) {
        if (hasOwn(source, n)) {
          target[n] = source[n];
        }
      }
    }
    function parseUtils(source, start) {
      var index = start;
      function char(n) {
        n = n || 0;
        return source.charAt(index + n);
      }
      function skip(n) {
        n = n || 1;
        index += n;
      }
      function skipBlanks() {
        var blanks = 0;
        while (index < source.length) {
          var c2 = char();
          if (c2 !== " " && c2 !== "\n" && c2 !== "	" && c2 !== "\r") {
            return blanks;
          }
          blanks++;
          skip();
        }
        return -1;
      }
      function substringFromIndex() {
        return source.substring(index);
      }
      function substringStartsWith(text) {
        return source.substring(index, index + text.length) === text;
      }
      function substringStartsWithCaseInsensitive(text) {
        return source.substring(index, index + text.length).toUpperCase() === text.toUpperCase();
      }
      function getMatch(args) {
        var expr = g.reg("^", args);
        var match = expr.exec(substringFromIndex());
        if (match) {
          skip(match[0].length);
          return match[0];
        }
        return null;
      }
      return {
        char,
        getIndex: function() {
          return index;
        },
        getMatch,
        getSource: function() {
          return source;
        },
        skip,
        skipBlanks,
        substringFromIndex,
        substringStartsWith,
        substringStartsWithCaseInsensitive
      };
    }
    function parseDoctypeInternalSubset(p2, errorHandler) {
      function parsePI(p3, errorHandler2) {
        var match = g.PI.exec(p3.substringFromIndex());
        if (!match) {
          return errorHandler2.fatalError("processing instruction is not well-formed at position " + p3.getIndex());
        }
        if (match[1].toLowerCase() === "xml") {
          return errorHandler2.fatalError(
            "xml declaration is only allowed at the start of the document, but found at position " + p3.getIndex()
          );
        }
        p3.skip(match[0].length);
        return match[0];
      }
      var source = p2.getSource();
      if (p2.char() === "[") {
        p2.skip(1);
        var intSubsetStart = p2.getIndex();
        while (p2.getIndex() < source.length) {
          p2.skipBlanks();
          if (p2.char() === "]") {
            var internalSubset = source.substring(intSubsetStart, p2.getIndex());
            p2.skip(1);
            return internalSubset;
          }
          var current = null;
          if (p2.char() === "<" && p2.char(1) === "!") {
            switch (p2.char(2)) {
              case "E":
                if (p2.char(3) === "L") {
                  current = p2.getMatch(g.elementdecl);
                } else if (p2.char(3) === "N") {
                  current = p2.getMatch(g.EntityDecl);
                }
                break;
              case "A":
                current = p2.getMatch(g.AttlistDecl);
                break;
              case "N":
                current = p2.getMatch(g.NotationDecl);
                break;
              case "-":
                current = p2.getMatch(g.Comment);
                break;
            }
          } else if (p2.char() === "<" && p2.char(1) === "?") {
            current = parsePI(p2, errorHandler);
          } else if (p2.char() === "%") {
            current = p2.getMatch(g.PEReference);
          } else {
            return errorHandler.fatalError("Error detected in Markup declaration");
          }
          if (!current) {
            return errorHandler.fatalError("Error in internal subset at position " + p2.getIndex());
          }
        }
        return errorHandler.fatalError("doctype internal subset is not well-formed, missing ]");
      }
    }
    function parseDoctypeCommentOrCData(source, start, domBuilder, errorHandler, isHTML) {
      var p2 = parseUtils(source, start);
      switch (isHTML ? p2.char(2).toUpperCase() : p2.char(2)) {
        case "-":
          var comment = p2.getMatch(g.Comment);
          if (comment) {
            domBuilder.comment(comment, g.COMMENT_START.length, comment.length - g.COMMENT_START.length - g.COMMENT_END.length);
            return p2.getIndex();
          } else {
            return errorHandler.fatalError("comment is not well-formed at position " + p2.getIndex());
          }
        case "[":
          var cdata = p2.getMatch(g.CDSect);
          if (cdata) {
            if (!isHTML && !domBuilder.currentElement) {
              return errorHandler.fatalError("CDATA outside of element");
            }
            domBuilder.startCDATA();
            domBuilder.characters(cdata, g.CDATA_START.length, cdata.length - g.CDATA_START.length - g.CDATA_END.length);
            domBuilder.endCDATA();
            return p2.getIndex();
          } else {
            return errorHandler.fatalError("Invalid CDATA starting at position " + start);
          }
        case "D": {
          if (domBuilder.doc && domBuilder.doc.documentElement) {
            return errorHandler.fatalError("Doctype not allowed inside or after documentElement at position " + p2.getIndex());
          }
          if (isHTML ? !p2.substringStartsWithCaseInsensitive(g.DOCTYPE_DECL_START) : !p2.substringStartsWith(g.DOCTYPE_DECL_START)) {
            return errorHandler.fatalError("Expected " + g.DOCTYPE_DECL_START + " at position " + p2.getIndex());
          }
          p2.skip(g.DOCTYPE_DECL_START.length);
          if (p2.skipBlanks() < 1) {
            return errorHandler.fatalError("Expected whitespace after " + g.DOCTYPE_DECL_START + " at position " + p2.getIndex());
          }
          var doctype = {
            name: void 0,
            publicId: void 0,
            systemId: void 0,
            internalSubset: void 0
          };
          doctype.name = p2.getMatch(g.Name);
          if (!doctype.name)
            return errorHandler.fatalError("doctype name missing or contains unexpected characters at position " + p2.getIndex());
          if (isHTML && doctype.name.toLowerCase() !== "html") {
            errorHandler.warning("Unexpected DOCTYPE in HTML document at position " + p2.getIndex());
          }
          p2.skipBlanks();
          if (p2.substringStartsWith(g.PUBLIC) || p2.substringStartsWith(g.SYSTEM)) {
            var match = g.ExternalID_match.exec(p2.substringFromIndex());
            if (!match) {
              return errorHandler.fatalError("doctype external id is not well-formed at position " + p2.getIndex());
            }
            if (match.groups.SystemLiteralOnly !== void 0) {
              doctype.systemId = match.groups.SystemLiteralOnly;
            } else {
              doctype.systemId = match.groups.SystemLiteral;
              doctype.publicId = match.groups.PubidLiteral;
            }
            p2.skip(match[0].length);
          } else if (isHTML && p2.substringStartsWithCaseInsensitive(g.SYSTEM)) {
            p2.skip(g.SYSTEM.length);
            if (p2.skipBlanks() < 1) {
              return errorHandler.fatalError("Expected whitespace after " + g.SYSTEM + " at position " + p2.getIndex());
            }
            doctype.systemId = p2.getMatch(g.ABOUT_LEGACY_COMPAT_SystemLiteral);
            if (!doctype.systemId) {
              return errorHandler.fatalError(
                "Expected " + g.ABOUT_LEGACY_COMPAT + " in single or double quotes after " + g.SYSTEM + " at position " + p2.getIndex()
              );
            }
          }
          if (isHTML && doctype.systemId && !g.ABOUT_LEGACY_COMPAT_SystemLiteral.test(doctype.systemId)) {
            errorHandler.warning("Unexpected doctype.systemId in HTML document at position " + p2.getIndex());
          }
          if (!isHTML) {
            p2.skipBlanks();
            doctype.internalSubset = parseDoctypeInternalSubset(p2, errorHandler);
          }
          p2.skipBlanks();
          if (p2.char() !== ">") {
            return errorHandler.fatalError("doctype not terminated with > at position " + p2.getIndex());
          }
          p2.skip(1);
          domBuilder.startDTD(doctype.name, doctype.publicId, doctype.systemId, doctype.internalSubset);
          domBuilder.endDTD();
          return p2.getIndex();
        }
        default:
          return errorHandler.fatalError('Not well-formed XML starting with "<!" at position ' + start);
      }
    }
    function parseProcessingInstruction(source, start, domBuilder, errorHandler) {
      var match = source.substring(start).match(g.PI);
      if (!match) {
        return errorHandler.fatalError("Invalid processing instruction starting at position " + start);
      }
      if (match[1].toLowerCase() === "xml") {
        if (start > 0) {
          return errorHandler.fatalError(
            "processing instruction at position " + start + " is an xml declaration which is only at the start of the document"
          );
        }
        if (!g.XMLDecl.test(source.substring(start))) {
          return errorHandler.fatalError("xml declaration is not well-formed");
        }
      }
      domBuilder.processingInstruction(match[1], match[2]);
      return start + match[0].length;
    }
    function ElementAttributes() {
      this.attributeNames = /* @__PURE__ */ Object.create(null);
    }
    ElementAttributes.prototype = {
      setTagName: function(tagName) {
        if (!g.QName_exact.test(tagName)) {
          throw new Error("invalid tagName:" + tagName);
        }
        this.tagName = tagName;
      },
      addValue: function(qName, value, offset) {
        if (!g.QName_exact.test(qName)) {
          throw new Error("invalid attribute:" + qName);
        }
        this.attributeNames[qName] = this.length;
        this[this.length++] = { qName, value, offset };
      },
      length: 0,
      getLocalName: function(i) {
        return this[i].localName;
      },
      getLocator: function(i) {
        return this[i].locator;
      },
      getQName: function(i) {
        return this[i].qName;
      },
      getURI: function(i) {
        return this[i].uri;
      },
      getValue: function(i) {
        return this[i].value;
      }
      //	,getIndex:function(uri, localName)){
      //		if(localName){
      //
      //		}else{
      //			var qName = uri
      //		}
      //	},
      //	getValue:function(){return this.getValue(this.getIndex.apply(this,arguments))},
      //	getType:function(uri,localName){}
      //	getType:function(i){},
    };
    exports.XMLReader = XMLReader;
    exports.parseUtils = parseUtils;
    exports.parseDoctypeCommentOrCData = parseDoctypeCommentOrCData;
  }
});

// node_modules/@xmldom/xmldom/lib/dom-parser.js
var require_dom_parser = __commonJS({
  "node_modules/@xmldom/xmldom/lib/dom-parser.js"(exports) {
    "use strict";
    var conventions = require_conventions();
    var dom = require_dom();
    var errors = require_errors();
    var entities = require_entities();
    var sax = require_sax();
    var DOMImplementation = dom.DOMImplementation;
    var hasDefaultHTMLNamespace = conventions.hasDefaultHTMLNamespace;
    var isHTMLMimeType = conventions.isHTMLMimeType;
    var isValidMimeType = conventions.isValidMimeType;
    var MIME_TYPE = conventions.MIME_TYPE;
    var NAMESPACE = conventions.NAMESPACE;
    var ParseError = errors.ParseError;
    var XMLReader = sax.XMLReader;
    function normalizeLineEndings(input) {
      return input.replace(/\r[\n\u0085]/g, "\n").replace(/[\r\u0085\u2028\u2029]/g, "\n");
    }
    function DOMParser2(options) {
      options = options || {};
      if (options.locator === void 0) {
        options.locator = true;
      }
      this.assign = options.assign || conventions.assign;
      this.domHandler = options.domHandler || DOMHandler;
      this.onError = options.onError || options.errorHandler;
      if (options.errorHandler && typeof options.errorHandler !== "function") {
        throw new TypeError("errorHandler object is no longer supported, switch to onError!");
      } else if (options.errorHandler) {
        options.errorHandler("warning", "The `errorHandler` option has been deprecated, use `onError` instead!", this);
      }
      this.normalizeLineEndings = options.normalizeLineEndings || normalizeLineEndings;
      this.locator = !!options.locator;
      this.xmlns = this.assign(/* @__PURE__ */ Object.create(null), options.xmlns);
    }
    DOMParser2.prototype.parseFromString = function(source, mimeType) {
      if (!isValidMimeType(mimeType)) {
        throw new TypeError('DOMParser.parseFromString: the provided mimeType "' + mimeType + '" is not valid.');
      }
      var defaultNSMap = this.assign(/* @__PURE__ */ Object.create(null), this.xmlns);
      var entityMap = entities.XML_ENTITIES;
      var defaultNamespace = defaultNSMap[""] || null;
      if (hasDefaultHTMLNamespace(mimeType)) {
        entityMap = entities.HTML_ENTITIES;
        defaultNamespace = NAMESPACE.HTML;
      } else if (mimeType === MIME_TYPE.XML_SVG_IMAGE) {
        defaultNamespace = NAMESPACE.SVG;
      }
      defaultNSMap[""] = defaultNamespace;
      defaultNSMap.xml = defaultNSMap.xml || NAMESPACE.XML;
      var domBuilder = new this.domHandler({
        mimeType,
        defaultNamespace,
        onError: this.onError
      });
      var locator = this.locator ? {} : void 0;
      if (this.locator) {
        domBuilder.setDocumentLocator(locator);
      }
      var sax2 = new XMLReader();
      sax2.errorHandler = domBuilder;
      sax2.domBuilder = domBuilder;
      var isXml = !conventions.isHTMLMimeType(mimeType);
      if (isXml && typeof source !== "string") {
        sax2.errorHandler.fatalError("source is not a string");
      }
      sax2.parse(this.normalizeLineEndings(String(source)), defaultNSMap, entityMap);
      if (!domBuilder.doc.documentElement) {
        sax2.errorHandler.fatalError("missing root element");
      }
      return domBuilder.doc;
    };
    function DOMHandler(options) {
      var opt = options || {};
      this.mimeType = opt.mimeType || MIME_TYPE.XML_APPLICATION;
      this.defaultNamespace = opt.defaultNamespace || null;
      this.cdata = false;
      this.currentElement = void 0;
      this.doc = void 0;
      this.locator = void 0;
      this.onError = opt.onError;
    }
    function position(locator, node) {
      node.lineNumber = locator.lineNumber;
      node.columnNumber = locator.columnNumber;
    }
    DOMHandler.prototype = {
      /**
       * Either creates an XML or an HTML document and stores it under `this.doc`.
       * If it is an XML document, `this.defaultNamespace` is used to create it,
       * and it will not contain any `childNodes`.
       * If it is an HTML document, it will be created without any `childNodes`.
       *
       * @see http://www.saxproject.org/apidoc/org/xml/sax/ContentHandler.html
       */
      startDocument: function() {
        var impl = new DOMImplementation();
        this.doc = isHTMLMimeType(this.mimeType) ? impl.createHTMLDocument(false) : impl.createDocument(this.defaultNamespace, "");
      },
      startElement: function(namespaceURI, localName, qName, attrs) {
        var doc = this.doc;
        var el = doc.createElementNS(namespaceURI, qName || localName);
        var len = attrs.length;
        appendElement(this, el);
        this.currentElement = el;
        this.locator && position(this.locator, el);
        for (var i = 0; i < len; i++) {
          var namespaceURI = attrs.getURI(i);
          var value = attrs.getValue(i);
          var qName = attrs.getQName(i);
          var attr = doc.createAttributeNS(namespaceURI, qName);
          this.locator && position(attrs.getLocator(i), attr);
          attr.value = attr.nodeValue = value;
          el.setAttributeNode(attr);
        }
      },
      endElement: function(namespaceURI, localName, qName) {
        this.currentElement = this.currentElement.parentNode;
      },
      startPrefixMapping: function(prefix, uri) {
      },
      endPrefixMapping: function(prefix) {
      },
      processingInstruction: function(target, data) {
        var ins = this.doc.createProcessingInstruction(target, data);
        this.locator && position(this.locator, ins);
        appendElement(this, ins);
      },
      ignorableWhitespace: function(ch, start, length) {
      },
      characters: function(chars, start, length) {
        chars = _toString.apply(this, arguments);
        if (chars) {
          if (this.cdata) {
            var charNode = this.doc.createCDATASection(chars);
          } else {
            var charNode = this.doc.createTextNode(chars);
          }
          if (this.currentElement) {
            this.currentElement.appendChild(charNode);
          } else if (/^\s*$/.test(chars)) {
            this.doc.appendChild(charNode);
          }
          this.locator && position(this.locator, charNode);
        }
      },
      skippedEntity: function(name2) {
      },
      endDocument: function() {
        this.doc.normalize();
      },
      /**
       * Stores the locator to be able to set the `columnNumber` and `lineNumber`
       * on the created DOM nodes.
       *
       * @param {Locator} locator
       */
      setDocumentLocator: function(locator) {
        if (locator) {
          locator.lineNumber = 0;
        }
        this.locator = locator;
      },
      //LexicalHandler
      comment: function(chars, start, length) {
        chars = _toString.apply(this, arguments);
        var comm = this.doc.createComment(chars);
        this.locator && position(this.locator, comm);
        appendElement(this, comm);
      },
      startCDATA: function() {
        this.cdata = true;
      },
      endCDATA: function() {
        this.cdata = false;
      },
      startDTD: function(name2, publicId, systemId, internalSubset) {
        var impl = this.doc.implementation;
        if (impl && impl.createDocumentType) {
          var dt = impl.createDocumentType(name2, publicId, systemId, internalSubset);
          this.locator && position(this.locator, dt);
          appendElement(this, dt);
          this.doc.doctype = dt;
        }
      },
      reportError: function(level, message) {
        if (typeof this.onError === "function") {
          try {
            this.onError(level, message, this);
          } catch (e) {
            throw new ParseError("Reporting " + level + ' "' + message + '" caused ' + e, this.locator);
          }
        } else {
          console.error("[xmldom " + level + "]	" + message, _locator(this.locator));
        }
      },
      /**
       * @see http://www.saxproject.org/apidoc/org/xml/sax/ErrorHandler.html
       */
      warning: function(message) {
        this.reportError("warning", message);
      },
      error: function(message) {
        this.reportError("error", message);
      },
      /**
       * This function reports a fatal error and throws a ParseError.
       *
       * @param {string} message
       * - The message to be used for reporting and throwing the error.
       * @param {Error} [cause]
       * The error that caused this fatal error, preserved as the thrown `ParseError`'s `cause`.
       * @returns {never}
       * This function always throws an error and never returns a value.
       * @throws {ParseError}
       * Always throws a ParseError with the provided message.
       */
      fatalError: function(message, cause) {
        this.reportError("fatalError", message);
        throw new ParseError(message, this.locator, cause);
      }
    };
    function _locator(l2) {
      if (l2) {
        return "\n@#[line:" + l2.lineNumber + ",col:" + l2.columnNumber + "]";
      }
    }
    function _toString(chars, start, length) {
      if (typeof chars == "string") {
        return chars.substr(start, length);
      } else {
        if (chars.length >= start + length || start) {
          return new java.lang.String(chars, start, length) + "";
        }
        return chars;
      }
    }
    "endDTD,startEntity,endEntity,attributeDecl,elementDecl,externalEntityDecl,internalEntityDecl,resolveEntity,getExternalSubset,notationDecl,unparsedEntityDecl".replace(
      /\w+/g,
      function(key) {
        DOMHandler.prototype[key] = function() {
          return null;
        };
      }
    );
    function appendElement(handler, node) {
      if (!handler.currentElement) {
        handler.doc.appendChild(node);
      } else {
        handler.currentElement.appendChild(node);
      }
    }
    function onErrorStopParsing(level) {
      if (level === "error") throw "onErrorStopParsing";
    }
    function onWarningStopParsing() {
      throw "onWarningStopParsing";
    }
    exports.__DOMHandler = DOMHandler;
    exports.DOMParser = DOMParser2;
    exports.normalizeLineEndings = normalizeLineEndings;
    exports.onErrorStopParsing = onErrorStopParsing;
    exports.onWarningStopParsing = onWarningStopParsing;
  }
});

// node_modules/@xmldom/xmldom/lib/index.js
var require_lib = __commonJS({
  "node_modules/@xmldom/xmldom/lib/index.js"(exports) {
    "use strict";
    var conventions = require_conventions();
    exports.assign = conventions.assign;
    exports.hasDefaultHTMLNamespace = conventions.hasDefaultHTMLNamespace;
    exports.isHTMLMimeType = conventions.isHTMLMimeType;
    exports.isValidMimeType = conventions.isValidMimeType;
    exports.MIME_TYPE = conventions.MIME_TYPE;
    exports.NAMESPACE = conventions.NAMESPACE;
    var errors = require_errors();
    exports.DOMException = errors.DOMException;
    exports.DOMExceptionName = errors.DOMExceptionName;
    exports.ExceptionCode = errors.ExceptionCode;
    exports.ParseError = errors.ParseError;
    var dom = require_dom();
    exports.Attr = dom.Attr;
    exports.CDATASection = dom.CDATASection;
    exports.CharacterData = dom.CharacterData;
    exports.Comment = dom.Comment;
    exports.Document = dom.Document;
    exports.DocumentFragment = dom.DocumentFragment;
    exports.DocumentType = dom.DocumentType;
    exports.DOMImplementation = dom.DOMImplementation;
    exports.Element = dom.Element;
    exports.Entity = dom.Entity;
    exports.EntityReference = dom.EntityReference;
    exports.LiveNodeList = dom.LiveNodeList;
    exports.NamedNodeMap = dom.NamedNodeMap;
    exports.Node = dom.Node;
    exports.NodeList = dom.NodeList;
    exports.Notation = dom.Notation;
    exports.ProcessingInstruction = dom.ProcessingInstruction;
    exports.Text = dom.Text;
    exports.XMLSerializer = dom.XMLSerializer;
    var domParser = require_dom_parser();
    exports.DOMParser = domParser.DOMParser;
    exports.normalizeLineEndings = domParser.normalizeLineEndings;
    exports.onErrorStopParsing = domParser.onErrorStopParsing;
    exports.onWarningStopParsing = domParser.onWarningStopParsing;
  }
});

// index.js
import { basename as basename6, isAbsolute, resolve as resolve3 } from "node:path";
import { defineTool } from "@deepseek-ai/dsh-tools";
import Schema from "@deepseek-ai/schemastery";

// src/load.js
import { readFileSync, statSync } from "node:fs";
import { basename, extname } from "node:path";
import { createHash } from "node:crypto";

// src/errors.js
var GeodoctorError = class extends Error {
  /**
   * @param {string} code 稳定错误码，例如 CRS_REQUIRED / NO_POINT_COLUMNS
   * @param {string} message 面向用户的中文说明
   * @param {string | null} [hint] 下一步建议
   */
  constructor(code, message, hint = null) {
    super(message);
    this.name = "GeodoctorError";
    this.code = code;
    this.hint = hint;
  }
};

// src/csv.js
function toUint8(buffer) {
  if (buffer instanceof Uint8Array) return buffer;
  if (typeof buffer === "string") return new TextEncoder().encode(buffer);
  throw new GeodoctorError("INVALID_INPUT", "CSV \u5185\u5BB9\u5FC5\u987B\u662F Buffer\u3001Uint8Array \u6216\u5B57\u7B26\u4E32\u3002");
}
function normalizeEncoding(encoding) {
  const e = String(encoding).trim().toLowerCase().replace(/_/g, "-");
  if (["gbk", "gb2312", "gb18030", "cp936"].includes(e)) return "gb18030";
  if (["utf8", "utf-8-sig", "utf-8-bom"].includes(e)) return "utf-8";
  if (["utf16le", "utf-16le", "utf-16"].includes(e)) return "utf-16le";
  if (["utf16be", "utf-16be"].includes(e)) return "utf-16be";
  return e;
}
function stripBom(text) {
  return text.charCodeAt(0) === 65279 ? text.slice(1) : text;
}
function decodeText(buffer, options = {}) {
  if (typeof buffer === "string") return { text: stripBom(buffer), encoding: "utf-8" };
  const buf = toUint8(buffer);
  if (options.encoding) {
    const enc = normalizeEncoding(options.encoding);
    try {
      return { text: stripBom(new TextDecoder(enc, { fatal: false }).decode(buf)), encoding: enc };
    } catch {
      throw new GeodoctorError("ENCODING_UNSUPPORTED", `\u4E0D\u652F\u6301\u6307\u5B9A\u7684\u7F16\u7801\uFF1A${options.encoding}`, "\u53EF\u6539\u7528 utf-8\u3001gbk\uFF08gb18030\uFF09\u6216 utf-16le\u3002");
    }
  }
  if (buf.length >= 3 && buf[0] === 239 && buf[1] === 187 && buf[2] === 191) {
    return { text: new TextDecoder("utf-8").decode(buf.subarray(3)), encoding: "utf-8-bom" };
  }
  if (buf.length >= 2 && buf[0] === 255 && buf[1] === 254) {
    return { text: new TextDecoder("utf-16le").decode(buf.subarray(2)), encoding: "utf-16le" };
  }
  if (buf.length >= 2 && buf[0] === 254 && buf[1] === 255) {
    return { text: new TextDecoder("utf-16be").decode(buf.subarray(2)), encoding: "utf-16be" };
  }
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(buf), encoding: "utf-8" };
  } catch {
  }
  try {
    return { text: new TextDecoder("gb18030", { fatal: true }).decode(buf), encoding: "gbk" };
  } catch {
    return { text: new TextDecoder("utf-8").decode(buf), encoding: "utf-8" };
  }
}
var CANDIDATE_DELIMITERS = [",", "	", ";", "|"];
function countOutsideQuotes(line, delimiter) {
  let count = 0;
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') inQuotes = !inQuotes;
    else if (ch === delimiter && !inQuotes) count += 1;
  }
  return count;
}
function detectDelimiter(text) {
  const lines = text.split(/\r\n|\n|\r/).filter((line) => line.trim() !== "").slice(0, 15);
  if (lines.length === 0) return ",";
  let best = ",";
  let bestScore = -1;
  for (const delimiter of CANDIDATE_DELIMITERS) {
    const counts = lines.map((line) => countOutsideQuotes(line, delimiter));
    const positive = counts.filter((c2) => c2 > 0);
    if (positive.length === 0) continue;
    const score = positive.reduce((a, b) => a + b, 0) + (counts[0] > 0 ? 1e3 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = delimiter;
    }
  }
  return best;
}
function parseCsv(text, options = {}) {
  const source = text.charCodeAt(0) === 65279 ? text.slice(1) : text;
  const delimiter = options.delimiter ?? detectDelimiter(source);
  if (delimiter.length !== 1) {
    throw new GeodoctorError("INVALID_DELIMITER", `\u5206\u9694\u7B26\u5FC5\u987B\u662F\u5355\u4E2A\u5B57\u7B26\uFF0C\u6536\u5230\uFF1A${JSON.stringify(delimiter)}`);
  }
  const rows = [];
  const rowLines = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  let quoteStart = false;
  let line = 1;
  let recordStartLine = 1;
  let i = 0;
  const pushRow = () => {
    row.push(field);
    field = "";
    quoteStart = false;
    if (!(row.length === 1 && row[0].trim() === "")) {
      rows.push(row);
      rowLines.push(recordStartLine);
    }
    row = [];
  };
  while (i < source.length) {
    const ch = source[i];
    if (inQuotes) {
      if (ch === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      if (ch === "\r" || ch === "\n") {
        if (ch === "\r" && source[i + 1] === "\n") {
          field += "\r\n";
          i += 2;
        } else {
          field += ch;
          i += 1;
        }
        line += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }
    if (ch === '"' && field.trim() === "") {
      field = "";
      inQuotes = true;
      quoteStart = true;
      i += 1;
      continue;
    }
    if (ch === delimiter) {
      row.push(field);
      field = "";
      quoteStart = false;
      i += 1;
      continue;
    }
    if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && source[i + 1] === "\n") i += 1;
      i += 1;
      pushRow();
      line += 1;
      recordStartLine = line;
      continue;
    }
    field += ch;
    i += 1;
  }
  if (inQuotes) {
    throw new GeodoctorError("CSV_UNTERMINATED_QUOTE", "CSV \u4E2D\u5B58\u5728\u672A\u95ED\u5408\u7684\u5F15\u53F7\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u683C\u5F0F\u3002");
  }
  if (field !== "" || row.length > 0 || quoteStart) pushRow();
  return { rows, delimiter, rowLines };
}

// src/xlsx.js
import zlib from "node:zlib";
var EOCD_SIGNATURE = 101010256;
var CENTRAL_DIRECTORY_SIGNATURE = 33639248;
var LOCAL_FILE_SIGNATURE = 67324752;
var EOCD_MIN_SIZE = 22;
var MAX_ZIP_COMMENT = 65535;
var ZIP64_SENTINEL_16 = 65535;
var ZIP64_SENTINEL_32 = 4294967295;
var FLAG_ENCRYPTED = 1;
var MAX_ENTRY_SIZE = 100 * 1024 * 1024;
var MAX_ROWS = 1048576;
var MAX_COLUMNS = 16384;
var OLE_SIGNATURE = [208, 207, 17, 224, 161, 177, 26, 225];
var XML_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
function xlsxError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}
function toBuffer(input) {
  if (Buffer.isBuffer(input)) return input;
  if (input instanceof Uint8Array) return Buffer.from(input.buffer, input.byteOffset, input.byteLength);
  if (input instanceof ArrayBuffer) return Buffer.from(input);
  return null;
}
function isZipBuffer(buffer) {
  const buf = toBuffer(buffer);
  if (buf === null || buf.length < 4) return false;
  if (buf[0] !== 80 || buf[1] !== 75) return false;
  if (buf[2] === 3 && buf[3] === 4) return true;
  return buf[2] === 5 && buf[3] === 6;
}
function isOleCompoundFile(buf) {
  if (buf.length < OLE_SIGNATURE.length) return false;
  return OLE_SIGNATURE.every((byte, index) => buf[index] === byte);
}
function decodeXmlEntities(text) {
  if (!text || !text.includes("&")) return text;
  return text.replace(/&(#(?:[xX][0-9a-fA-F]+|[0-9]+)|amp|lt|gt|quot|apos);/g, (match, entity) => {
    if (entity[0] !== "#") return XML_ENTITIES[entity];
    const isHex = entity[1] === "x" || entity[1] === "X";
    const codePoint = Number.parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
    if (!Number.isInteger(codePoint) || codePoint < 0 || codePoint > 1114111) return match;
    return String.fromCodePoint(codePoint);
  });
}
function parseAttributes(source) {
  const attributes = /* @__PURE__ */ Object.create(null);
  const attributeRe = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match;
  while ((match = attributeRe.exec(source)) !== null) {
    attributes[match[1]] = decodeXmlEntities(match[2] ?? match[3]);
  }
  return attributes;
}
function findAttribute(attributes, name2) {
  if (attributes[name2] !== void 0) return attributes[name2];
  const lowerName = name2.toLowerCase();
  for (const key of Object.keys(attributes)) {
    if (key.toLowerCase() === lowerName) return attributes[key];
  }
  return void 0;
}
function readRelationshipId(attributes) {
  if (attributes["r:id"] !== void 0) return attributes["r:id"];
  for (const [key, value] of Object.entries(attributes)) {
    const separator = key.indexOf(":");
    if (separator !== -1 && key.slice(separator + 1).toLowerCase() === "id") return value;
  }
  return attributes.id;
}
function extractRichText(xml) {
  const withoutPhonetic = xml.replace(/<rPh\b[^>]*\/>|<rPh\b[^>]*>[\s\S]*?<\/rPh>/g, "");
  let text = "";
  const textRe = /<t\b[^>]*\/>|<t\b[^>]*>([\s\S]*?)<\/t>/g;
  let match;
  while ((match = textRe.exec(withoutPhonetic)) !== null) {
    if (match[1] !== void 0) text += decodeXmlEntities(match[1]);
  }
  return text;
}
function parseSharedStrings(xml) {
  const strings = [];
  const siRe = /<si\b[^>]*\/>|<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let match;
  while ((match = siRe.exec(xml)) !== null) {
    strings.push(match[1] === void 0 ? "" : extractRichText(match[1]));
  }
  return strings;
}
function readValueTag(content) {
  const match = /<v\b[^>]*\/>|<v\b[^>]*>([\s\S]*?)<\/v>/.exec(content);
  if (!match || match[1] === void 0) return null;
  return match[1];
}
function parseWorkbookSheets(xml) {
  const sheets = [];
  const sheetRe = /<sheet\b([^>]*?)\/?>/g;
  let match;
  while ((match = sheetRe.exec(xml)) !== null) {
    const attributes = parseAttributes(match[1]);
    sheets.push({
      name: findAttribute(attributes, "name") ?? "",
      relationshipId: readRelationshipId(attributes)
    });
  }
  return sheets;
}
function parseRelationships(xml) {
  const relationships = /* @__PURE__ */ new Map();
  const relationshipRe = /<Relationship\b([^>]*?)\/?>/g;
  let match;
  while ((match = relationshipRe.exec(xml)) !== null) {
    const attributes = parseAttributes(match[1]);
    const id = findAttribute(attributes, "Id");
    const target = findAttribute(attributes, "Target");
    if (id === void 0 || target === void 0 || target === "") continue;
    relationships.set(id, {
      target,
      type: findAttribute(attributes, "Type") ?? ""
    });
  }
  return relationships;
}
function normalizeZipPath(baseDirectory, target) {
  const normalizedTarget = target.replace(/\\/g, "/");
  const segments = normalizedTarget.startsWith("/") ? [] : baseDirectory.split("/").filter(Boolean);
  for (const segment of normalizedTarget.split("/")) {
    if (segment === "" || segment === ".") continue;
    if (segment === "..") segments.pop();
    else segments.push(segment);
  }
  return segments.join("/");
}
function parseCellColumn(reference) {
  if (typeof reference !== "string") return null;
  const match = /^\s*([A-Za-z]+)/.exec(reference);
  if (!match) return null;
  let column = 0;
  for (const letter of match[1].toUpperCase()) {
    column = column * 26 + (letter.charCodeAt(0) - 64);
  }
  return column - 1;
}
function parseCellValue(type, content, sharedStrings) {
  if (type === "inlineStr") {
    const inlineMatch = /<is\b[^>]*\/>|<is\b[^>]*>([\s\S]*?)<\/is>/.exec(content);
    if (inlineMatch) {
      return inlineMatch[1] === void 0 ? "" : extractRichText(inlineMatch[1]);
    }
    const fallback = readValueTag(content);
    return fallback === null ? null : decodeXmlEntities(fallback);
  }
  if (type === "e") return null;
  const raw = readValueTag(content);
  if (raw === null) return null;
  switch (type) {
    case "s": {
      const trimmed = raw.trim();
      if (!/^\d+$/.test(trimmed)) return null;
      const index = Number(trimmed);
      return index < sharedStrings.length ? sharedStrings[index] : null;
    }
    case "str":
      return decodeXmlEntities(raw);
    case "b": {
      const normalized = raw.trim().toLowerCase();
      if (normalized === "1" || normalized === "true") return true;
      if (normalized === "0" || normalized === "false") return false;
      return null;
    }
    default: {
      const numeric = Number.parseFloat(raw.trim());
      return Number.isFinite(numeric) ? numeric : null;
    }
  }
}
function parseRowContent(xml, sharedStrings) {
  const cells = [];
  let maxColumn = -1;
  let nextColumn = 0;
  const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let match;
  while ((match = cellRe.exec(xml)) !== null) {
    const attributes = parseAttributes(match[1]);
    const referencedColumn = parseCellColumn(attributes.r);
    const column = referencedColumn ?? nextColumn;
    if (column >= MAX_COLUMNS) {
      throw xlsxError("XLSX_INVALID", `cell column ${column + 1} exceeds the Excel column limit`);
    }
    nextColumn = column + 1;
    cells[column] = parseCellValue(attributes.t ?? "", match[2] ?? "", sharedStrings);
    if (column > maxColumn) maxColumn = column;
  }
  if (maxColumn < 0) return [];
  for (let column = 0; column <= maxColumn; column += 1) {
    if (cells[column] === void 0) cells[column] = null;
  }
  return cells;
}
function parseWorksheetRows(xml, sharedStrings) {
  const sheetDataMatch = /<sheetData\b[^>]*\/>|<sheetData\b[^>]*>([\s\S]*?)<\/sheetData>/.exec(xml);
  if (!sheetDataMatch || sheetDataMatch[1] === void 0) return [];
  const rows = [];
  const rowRe = /<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g;
  let previousRowNumber = 0;
  let match;
  while ((match = rowRe.exec(sheetDataMatch[1])) !== null) {
    const attributes = parseAttributes(match[1]);
    const explicitRowNumber = Number.parseInt(attributes.r ?? "", 10);
    const rowNumber = Number.isInteger(explicitRowNumber) && explicitRowNumber > 0 ? explicitRowNumber : previousRowNumber + 1;
    if (rowNumber > MAX_ROWS) {
      throw xlsxError("XLSX_INVALID", `row ${rowNumber} exceeds the Excel row limit`);
    }
    previousRowNumber = rowNumber;
    while (rows.length < rowNumber - 1) rows.push([]);
    rows[rowNumber - 1] = parseRowContent(match[2] ?? "", sharedStrings);
  }
  while (rows.length > 0 && rows[rows.length - 1].length === 0) rows.pop();
  return rows;
}
function findEndOfCentralDirectory(view, length) {
  if (length < EOCD_MIN_SIZE) return -1;
  const earliest = Math.max(0, length - EOCD_MIN_SIZE - MAX_ZIP_COMMENT);
  let fallback = -1;
  for (let offset = length - EOCD_MIN_SIZE; offset >= earliest; offset -= 1) {
    if (view.getUint32(offset, true) !== EOCD_SIGNATURE) continue;
    const commentLength = view.getUint16(offset + 20, true);
    if (offset + EOCD_MIN_SIZE + commentLength === length) return offset;
    if (fallback === -1) fallback = offset;
  }
  return fallback;
}
function extractEntry(buf, view, entry) {
  if (entry.compressedSize === ZIP64_SENTINEL_32 || entry.uncompressedSize === ZIP64_SENTINEL_32 || entry.localHeaderOffset === ZIP64_SENTINEL_32) {
    throw xlsxError("XLSX_UNSUPPORTED", `ZIP64 entry "${entry.name}" is not supported`);
  }
  if ((entry.flags & FLAG_ENCRYPTED) !== 0) {
    throw xlsxError("XLSX_UNSUPPORTED", `encrypted zip entry "${entry.name}" is not supported`);
  }
  if (entry.uncompressedSize > MAX_ENTRY_SIZE || entry.method === 0 && entry.compressedSize > MAX_ENTRY_SIZE) {
    throw xlsxError("XLSX_UNSUPPORTED", `zip entry "${entry.name}" exceeds the ${MAX_ENTRY_SIZE} byte decompression limit`);
  }
  const localOffset = entry.localHeaderOffset;
  if (localOffset + 30 > buf.length) {
    throw xlsxError("XLSX_INVALID", `local header for "${entry.name}" is out of bounds`);
  }
  if (view.getUint32(localOffset, true) !== LOCAL_FILE_SIGNATURE) {
    throw xlsxError("XLSX_INVALID", `invalid local header signature for "${entry.name}"`);
  }
  const nameLength = view.getUint16(localOffset + 26, true);
  const extraLength = view.getUint16(localOffset + 28, true);
  const dataStart = localOffset + 30 + nameLength + extraLength;
  const dataEnd = dataStart + entry.compressedSize;
  if (dataEnd > buf.length) {
    throw xlsxError("XLSX_INVALID", `data for "${entry.name}" is truncated`);
  }
  const compressed = buf.subarray(dataStart, dataEnd);
  if (entry.method === 0) return Buffer.from(compressed);
  if (entry.method === 8) {
    try {
      return zlib.inflateRawSync(compressed, { maxOutputLength: MAX_ENTRY_SIZE });
    } catch (error) {
      const tooLarge = error instanceof RangeError && (error.code === "ERR_BUFFER_TOO_LARGE" || /larger than/i.test(error.message));
      if (tooLarge) {
        throw xlsxError("XLSX_UNSUPPORTED", `zip entry "${entry.name}" exceeds the ${MAX_ENTRY_SIZE} byte decompression limit`);
      }
      const reason = error instanceof Error ? error.message : String(error);
      throw xlsxError("XLSX_INVALID", `failed to decompress "${entry.name}": ${reason}`);
    }
  }
  throw xlsxError("XLSX_UNSUPPORTED", `unsupported zip compression method ${entry.method} for "${entry.name}"`);
}
function parseZip(buf) {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const eocdOffset = findEndOfCentralDirectory(view, buf.length);
  if (eocdOffset === -1) {
    throw xlsxError("XLSX_INVALID", "zip end-of-central-directory record was not found");
  }
  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const centralDirectorySize = view.getUint32(eocdOffset + 12, true);
  const centralDirectoryOffset = view.getUint32(eocdOffset + 16, true);
  if (totalEntries === ZIP64_SENTINEL_16 || centralDirectorySize === ZIP64_SENTINEL_32 || centralDirectoryOffset === ZIP64_SENTINEL_32) {
    throw xlsxError("XLSX_UNSUPPORTED", "ZIP64 archives are not supported");
  }
  if (centralDirectoryOffset + centralDirectorySize > buf.length) {
    throw xlsxError("XLSX_INVALID", "zip central directory is out of bounds");
  }
  const entries = /* @__PURE__ */ new Map();
  const lowerCaseEntries = /* @__PURE__ */ new Map();
  let offset = centralDirectoryOffset;
  for (let index = 0; index < totalEntries; index += 1) {
    if (offset + 46 > buf.length) {
      throw xlsxError("XLSX_INVALID", "zip central directory entry is truncated");
    }
    if (view.getUint32(offset, true) !== CENTRAL_DIRECTORY_SIGNATURE) {
      throw xlsxError("XLSX_INVALID", `invalid central directory signature at offset ${offset}`);
    }
    const flags = view.getUint16(offset + 8, true);
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const uncompressedSize = view.getUint32(offset + 24, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localHeaderOffset = view.getUint32(offset + 42, true);
    const nextOffset = offset + 46 + nameLength + extraLength + commentLength;
    if (nextOffset > buf.length) {
      throw xlsxError("XLSX_INVALID", "zip central directory entry is truncated");
    }
    const name2 = buf.subarray(offset + 46, offset + 46 + nameLength).toString("utf8").replace(/^\/+/, "");
    if (name2.length > 0) {
      const entry = { name: name2, flags, method, compressedSize, uncompressedSize, localHeaderOffset };
      entries.set(name2, entry);
      const lowerName = name2.toLowerCase();
      if (!lowerCaseEntries.has(lowerName)) lowerCaseEntries.set(lowerName, entry);
    }
    offset = nextOffset;
  }
  function findEntry(name2) {
    return entries.get(name2) ?? lowerCaseEntries.get(name2.toLowerCase()) ?? null;
  }
  function readEntry(entry) {
    return extractEntry(buf, view, entry);
  }
  return { findEntry, readEntry };
}
function readZipText(zip, path) {
  const entry = zip.findEntry(path);
  if (entry === null) return null;
  const text = zip.readEntry(entry).toString("utf8");
  return text.charCodeAt(0) === 65279 ? text.slice(1) : text;
}
function resolveSharedStrings(zip, relationships) {
  const candidatePaths = [];
  for (const relationship of relationships.values()) {
    if (relationship.type.endsWith("/sharedStrings")) {
      candidatePaths.push(normalizeZipPath("xl", relationship.target));
    }
  }
  candidatePaths.push("xl/sharedStrings.xml");
  for (const path of candidatePaths) {
    const xml = readZipText(zip, path);
    if (xml !== null) return parseSharedStrings(xml);
  }
  return [];
}
function selectSheetIndex(sheets, requested) {
  if (requested === void 0 || requested === null) {
    if (sheets.length > 0) return 0;
    throw xlsxError("XLSX_SHEET_NOT_FOUND", "workbook contains no sheets");
  }
  if (typeof requested === "number") {
    if (Number.isInteger(requested) && requested >= 0 && requested < sheets.length) return requested;
    throw xlsxError("XLSX_SHEET_NOT_FOUND", `sheet index ${requested} is out of range`);
  }
  if (typeof requested === "string") {
    const name2 = requested.trim();
    const index = sheets.findIndex((sheet) => sheet.name === name2);
    if (index !== -1) return index;
    if (/^\d+$/.test(name2)) {
      const n = Number(name2);
      if (n >= 0 && n < sheets.length) return n;
      throw xlsxError("XLSX_SHEET_NOT_FOUND", `sheet "${name2}" was not found, and index ${n} is out of range (workbook has ${sheets.length} sheets)`);
    }
    throw xlsxError("XLSX_SHEET_NOT_FOUND", `sheet named "${requested}" was not found`);
  }
  throw xlsxError("XLSX_SHEET_NOT_FOUND", "sheet option must be a sheet name or a zero-based index");
}
function resolveWorksheetPath(zip, sheet, sheetIndex, relationships) {
  const relationship = sheet.relationshipId === void 0 ? void 0 : relationships.get(sheet.relationshipId);
  if (relationship !== void 0) {
    const candidate = normalizeZipPath("xl", relationship.target);
    if (zip.findEntry(candidate) !== null) return candidate;
  }
  const fallback = `xl/worksheets/sheet${sheetIndex + 1}.xml`;
  if (zip.findEntry(fallback) !== null) return fallback;
  return null;
}
function readXlsx(buffer, options = {}) {
  const buf = toBuffer(buffer);
  if (buf === null) {
    throw xlsxError("XLSX_INVALID", "xlsx input must be a Buffer or Uint8Array");
  }
  if (isOleCompoundFile(buf)) {
    throw xlsxError("XLSX_UNSUPPORTED", "encrypted or legacy OLE workbooks are not supported");
  }
  if (!isZipBuffer(buf)) {
    throw xlsxError("XLSX_INVALID", "input is not a zip/xlsx archive");
  }
  const zip = parseZip(buf);
  const workbookXml = readZipText(zip, "xl/workbook.xml");
  if (workbookXml === null) {
    throw xlsxError("XLSX_INVALID", "xl/workbook.xml is missing from the archive");
  }
  const sheets = parseWorkbookSheets(workbookXml);
  const relationshipsXml = readZipText(zip, "xl/_rels/workbook.xml.rels");
  const relationships = relationshipsXml === null ? /* @__PURE__ */ new Map() : parseRelationships(relationshipsXml);
  const requested = options === null ? void 0 : options.sheet;
  const sheetIndex = selectSheetIndex(sheets, requested);
  const sheet = sheets[sheetIndex];
  const worksheetPath = resolveWorksheetPath(zip, sheet, sheetIndex, relationships);
  if (worksheetPath === null) {
    throw xlsxError("XLSX_INVALID", `worksheet part for sheet "${sheet.name}" is missing from the archive`);
  }
  const worksheetXml = readZipText(zip, worksheetPath) ?? "";
  const sharedStrings = resolveSharedStrings(zip, relationships);
  const rows = parseWorksheetRows(worksheetXml, sharedStrings);
  return {
    sheetNames: sheets.map((item) => item.name),
    sheetName: sheet.name,
    rows
  };
}

// src/crs-proj.js
var import_proj4 = __toESM(require_proj4_src(), 1);
var WGS84_PROJ4 = "+proj=longlat +datum=WGS84 +no_defs";
var PROJ_CACHE = /* @__PURE__ */ new Map();
var LABEL_CACHE = /* @__PURE__ */ new Map();
var META_CACHE = /* @__PURE__ */ new Map();
function registerDef(id, def, label2, meta) {
  META_CACHE.set(id, meta);
  LABEL_CACHE.set(id, label2);
  PROJ_CACHE.set(id, def);
}
for (let zone = 25; zone <= 45; zone += 1) {
  const cm = zone * 3;
  const idWith = `epsg:${4488 + zone}`;
  const idWithout = `epsg:${4509 + zone}`;
  registerDef(
    idWith,
    `+proj=tmerc +lat_0=0 +lon_0=${cm} +k=1 +x_0=${zone * 1e6 + 5e5} +y_0=0 +ellps=GRS80 +units=m +no_defs`,
    `EPSG:${4488 + zone}\uFF08CGCS2000 3\xB0\u5E26 ${zone}\u5E26\uFF0C\u542B\u5E26\u53F7\uFF09`,
    { family: "cgcs2000_gk3", zone, hasZonePrefix: true, centralMeridian: cm, x0: zone * 1e6 + 5e5 }
  );
  registerDef(
    idWithout,
    `+proj=tmerc +lat_0=0 +lon_0=${cm} +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +units=m +no_defs`,
    `EPSG:${4509 + zone}\uFF08CGCS2000 3\xB0\u5E26 CM ${cm}\xB0E\uFF0C\u4E0D\u542B\u5E26\u53F7\uFF09`,
    { family: "cgcs2000_gk3", zone, hasZonePrefix: false, centralMeridian: cm, x0: 5e5 }
  );
}
for (let zone = 13; zone <= 23; zone += 1) {
  const cm = zone * 6 - 3;
  const idWith = `epsg:${4478 + zone}`;
  const idWithout = `epsg:${4489 + zone}`;
  registerDef(
    idWith,
    `+proj=tmerc +lat_0=0 +lon_0=${cm} +k=1 +x_0=${zone * 1e6 + 5e5} +y_0=0 +ellps=GRS80 +units=m +no_defs`,
    `EPSG:${4478 + zone}\uFF08CGCS2000 6\xB0\u5E26 ${zone}\u5E26\uFF0C\u542B\u5E26\u53F7\uFF09`,
    { family: "cgcs2000_gk6", zone, hasZonePrefix: true, centralMeridian: cm, x0: zone * 1e6 + 5e5 }
  );
  registerDef(
    idWithout,
    `+proj=tmerc +lat_0=0 +lon_0=${cm} +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +units=m +no_defs`,
    `EPSG:${4489 + zone}\uFF08CGCS2000 6\xB0\u5E26 CM ${cm}\xB0E\uFF0C\u4E0D\u542B\u5E26\u53F7\uFF09`,
    { family: "cgcs2000_gk6", zone, hasZonePrefix: false, centralMeridian: cm, x0: 5e5 }
  );
}
for (let zone = 1; zone <= 60; zone += 1) {
  const idN = `epsg:${32600 + zone}`;
  const idS = `epsg:${32700 + zone}`;
  const cm = zone * 6 - 183;
  registerDef(
    idN,
    `+proj=utm +zone=${zone} +datum=WGS84 +units=m +no_defs`,
    `EPSG:${32600 + zone}\uFF08WGS84 UTM ${zone}N\uFF09`,
    { family: "utm", zone, hemisphere: "N", hasZonePrefix: false, centralMeridian: cm, x0: 5e5 }
  );
  registerDef(
    idS,
    `+proj=utm +zone=${zone} +south +datum=WGS84 +units=m +no_defs`,
    `EPSG:${32700 + zone}\uFF08WGS84 UTM ${zone}S\uFF09`,
    { family: "utm", zone, hemisphere: "S", hasZonePrefix: false, centralMeridian: cm, x0: 5e5 }
  );
}
var CONVERTER_CACHE = /* @__PURE__ */ new Map();
function getConverter(id) {
  if (CONVERTER_CACHE.has(id)) return CONVERTER_CACHE.get(id);
  const def = PROJ_CACHE.get(id);
  if (!def) throw new Error(`\u4E0D\u652F\u6301\u7684\u6295\u5F71\u5750\u6807\u7CFB\uFF1A${id}`);
  const converter = (0, import_proj4.default)(def, WGS84_PROJ4);
  CONVERTER_CACHE.set(id, converter);
  return converter;
}
function isProjectedCrsId(id) {
  return typeof id === "string" && META_CACHE.has(id);
}
function getProjectedCrsLabel(id) {
  return LABEL_CACHE.get(id) ?? null;
}
function getProjectedCrsMeta(id) {
  return META_CACHE.get(id) ?? null;
}
function getProjectedEpsgCode(id) {
  if (!isProjectedCrsId(id)) return null;
  return id.toUpperCase();
}
function normalizeProjectedCrs(input) {
  if (input === null || input === void 0) return null;
  let s = String(input).normalize("NFKC").trim().toLowerCase();
  if (!s) return null;
  s = s.replace(/\s+/g, " ");
  if (/(beijing|北京\s*54|xian|西安\s*80|albers|lambert|equal[\s_-]*area|conic|stereo)/i.test(s)) {
    return null;
  }
  const epsg = /epsg[\s:]+(\d{4,5})/.exec(s)?.[1] ?? /srid\s*[=:]\s*(\d{4,5})/.exec(s)?.[1] ?? /^(\d{4,5})$/.exec(s)?.[1] ?? null;
  if (epsg) {
    const id = `epsg:${epsg}`;
    return META_CACHE.has(id) ? id : null;
  }
  const utmMatch = /(?:^|[^a-z])utm[\s_-]*(?:zone[\s_-]*)?(\d{1,2})\s*([ns])?(?:$|[^a-z0-9])/i.exec(s);
  if (utmMatch) {
    if (!/(nad|ed50|sad|tokyo|ch1903|grs|cgcs)/.test(s)) {
      const zone = Number(utmMatch[1]);
      const hemi = (utmMatch[2] ?? "n").toLowerCase();
      if (zone >= 1 && zone <= 60) {
        const id = `epsg:${(hemi === "s" ? 32700 : 32600) + zone}`;
        if (META_CACHE.has(id)) return id;
      }
    }
    return null;
  }
  const isCgcs = /(cgcs[\s_-]*2000|国家\s*2000|2000\s*国家|china[\s_-]+geodetic)/.test(s);
  const isGk = /(gauss[\s_-]*kruger|gauss|kruger|高斯|克吕格|3[\s_-]*degree|3[\s_-]*deg|3度|三度|3°|6[\s_-]*degree|6[\s_-]*deg|6度|六度|6°)/.test(s);
  if (isCgcs && isGk) {
    const is3Deg = /(3[\s_-]*degree|3[\s_-]*deg|3度|三度|3°)/.test(s);
    const is6Deg = /(6[\s_-]*degree|6[\s_-]*deg|6度|六度|6°)/.test(s);
    const hasNoPrefix = /(不含带号|无带号|cm[\s_-]*\d|中央经线)/.test(s);
    const cmMatch = /(?:cm|中央经线|中央子午线)[\s_:=：-]*(\d{2,3})\s*(?:e|°|度)?/i.exec(s);
    if (cmMatch) {
      const cm = Number(cmMatch[1]);
      if (is3Deg || !is6Deg && cm % 3 === 0 && cm % 6 !== 0) {
        const zone = cm / 3;
        if (Number.isInteger(zone) && zone >= 25 && zone <= 45) return `epsg:${4509 + zone}`;
      }
      if (is6Deg || !is3Deg && (cm + 3) % 6 === 0) {
        const zone = (cm + 3) / 6;
        if (Number.isInteger(zone) && zone >= 13 && zone <= 23) return `epsg:${4489 + zone}`;
      }
      return null;
    }
    const zoneMatch = /(?:zone[\s_-]*(\d{2})|(\d{2})\s*带)/i.exec(s);
    if (zoneMatch) {
      const zone = Number(zoneMatch[1] ?? zoneMatch[2]);
      if (is3Deg || !is6Deg && zone >= 25 && zone <= 45) {
        if (zone >= 25 && zone <= 45) {
          return hasNoPrefix ? `epsg:${4509 + zone}` : `epsg:${4488 + zone}`;
        }
      }
      if (is6Deg || !is3Deg && zone >= 13 && zone <= 23) {
        if (zone >= 13 && zone <= 23) {
          return hasNoPrefix ? `epsg:${4489 + zone}` : `epsg:${4478 + zone}`;
        }
      }
    }
  }
  return null;
}
function projectedToWgs84(x, y, crsId) {
  const converter = getConverter(crsId);
  const [lon, lat] = converter.forward([x, y]);
  return [lon, lat];
}
function wgs84ToProjected(lon, lat, crsId) {
  const converter = getConverter(crsId);
  const [x, y] = converter.inverse([lon, lat]);
  return [x, y];
}
function isValidProjectedRange(x, y, crsId) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  const meta = META_CACHE.get(crsId);
  if (!meta) return false;
  if (meta.hasZonePrefix) {
    const prefix = Math.floor(x / 1e6);
    const localX = x - prefix * 1e6;
    return prefix === meta.zone && localX >= -2e5 && localX <= 12e5 && y >= 0 && y <= 1e7;
  }
  if (meta.family === "utm") {
    return x >= -5e5 && x <= 15e5 && y >= 0 && y <= 105e5;
  }
  return x >= -2e5 && x <= 12e5 && y >= 0 && y <= 1e7;
}
function classifyGkZone(zonedX, northing) {
  if (northing < 1e6 || northing > 65e5) return null;
  const zone = Math.floor(zonedX / 1e6);
  const localE = zonedX - zone * 1e6;
  if (localE < 1e5 || localE > 9e5) return null;
  if (zone >= 25 && zone <= 45) return { family: "cgcs2000_gk3", zone, crs: `epsg:${4488 + zone}` };
  if (zone >= 13 && zone <= 23) return { family: "cgcs2000_gk6", zone, crs: `epsg:${4478 + zone}` };
  return null;
}
function looksLikeChinaWebMercator(points) {
  let hits = 0;
  for (const p2 of points) {
    if (!isWebMercatorRange(p2.lon, p2.lat)) return false;
    const lon = p2.lon / 6378137 * 180 / Math.PI;
    const lat = (2 * Math.atan(Math.exp(p2.lat / 6378137)) - Math.PI / 2) * (180 / Math.PI);
    if (lon >= 72 && lon <= 136 && lat >= 3 && lat <= 55) hits += 1;
  }
  return hits >= Math.ceil(points.length * 0.6);
}
function detectProjectedCrsHint(points) {
  if (!Array.isArray(points) || points.length === 0) {
    return { kind: "unknown", suggestedCrs: null, label: null, zone: null, family: null, detail: "" };
  }
  const n = points.length;
  const threshold = Math.ceil(n * 0.6);
  const gk3Hits = /* @__PURE__ */ new Map();
  for (const p2 of points) {
    const hit = classifyGkZone(p2.lon, p2.lat);
    if (hit && hit.family === "cgcs2000_gk3") gk3Hits.set(hit.crs, (gk3Hits.get(hit.crs) ?? 0) + 1);
  }
  const topGk3 = [...gk3Hits.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topGk3 && topGk3[1] >= threshold) {
    const crs = topGk3[0];
    const meta = getProjectedCrsMeta(crs);
    const label2 = getProjectedCrsLabel(crs);
    return {
      kind: "gk_zone",
      suggestedCrs: crs,
      label: label2,
      zone: meta.zone,
      family: meta.family,
      detail: `\u6570\u503C\u7B26\u5408 ${label2}\uFF08\u4E1C\u5750\u6807\u542B\u5E26\u53F7 ${meta.zone}\uFF0C\u547D\u4E2D ${topGk3[1]}/${n} \u884C\uFF09\uFF1A\u8BF7\u786E\u8BA4\u540E\u6307\u5B9A from=${crs} \u91CD\u8BD5\u3002`
    };
  }
  if (looksLikeChinaWebMercator(points)) {
    return {
      kind: "web_mercator",
      suggestedCrs: "epsg3857",
      label: "EPSG:3857\uFF08Web \u58A8\u5361\u6258\uFF09",
      zone: null,
      family: "web_mercator",
      detail: "\u6570\u503C\u8303\u56F4\u7B26\u5408 Web \u58A8\u5361\u6258\uFF1A\u8BF7\u6307\u5B9A from=epsg3857 \u540E\u91CD\u8BD5\u3002"
    };
  }
  const gk6Hits = /* @__PURE__ */ new Map();
  for (const p2 of points) {
    const hit = classifyGkZone(p2.lon, p2.lat);
    if (hit && hit.family === "cgcs2000_gk6") gk6Hits.set(hit.crs, (gk6Hits.get(hit.crs) ?? 0) + 1);
  }
  const topGk6 = [...gk6Hits.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topGk6 && topGk6[1] >= threshold) {
    const crs = topGk6[0];
    const meta = getProjectedCrsMeta(crs);
    const label2 = getProjectedCrsLabel(crs);
    return {
      kind: "gk_zone",
      suggestedCrs: crs,
      label: label2,
      zone: meta.zone,
      family: meta.family,
      detail: `\u6570\u503C\u7B26\u5408 ${label2}\uFF08\u4E1C\u5750\u6807\u542B\u5E26\u53F7 ${meta.zone}\uFF0C\u547D\u4E2D ${topGk6[1]}/${n} \u884C\uFF09\uFF1A\u8BF7\u786E\u8BA4\u540E\u6307\u5B9A from=${crs} \u91CD\u8BD5\u3002`
    };
  }
  const swapHits = /* @__PURE__ */ new Map();
  for (const p2 of points) {
    const hit = classifyGkZone(p2.lat, p2.lon);
    if (hit) swapHits.set(hit.crs, (swapHits.get(hit.crs) ?? 0) + 1);
  }
  const topSwap = [...swapHits.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topSwap && topSwap[1] >= threshold) {
    const crs = topSwap[0];
    const meta = getProjectedCrsMeta(crs);
    const label2 = getProjectedCrsLabel(crs);
    return {
      kind: "gk_zone_swapped",
      suggestedCrs: crs,
      label: label2,
      zone: meta.zone,
      family: meta.family,
      detail: `\u68C0\u6D4B\u5230\u56FD\u5185\u6D4B\u7ED8 X/Y \u8F74\u5E8F\uFF08X \u4E3A\u5317\u5750\u6807\u3001Y \u4E3A\u542B\u5E26\u53F7 ${meta.zone} \u7684\u4E1C\u5750\u6807\uFF09\uFF0C\u7B26\u5408 ${label2}\uFF08\u547D\u4E2D ${topSwap[1]}/${n} \u884C\uFF09\uFF1A\u8BF7\u4EA4\u6362\u7ECF/\u7EAC\u5217\uFF08\u628A Y \u8BBE\u4E3A lonColumn\u3001X \u8BBE\u4E3A latColumn\uFF09\u5E76\u6307\u5B9A from=${crs} \u540E\u91CD\u8BD5\u3002`
    };
  }
  const noPrefixCount = points.filter((p2) => p2.lon >= 1e5 && p2.lon <= 9e5 && p2.lat >= 1e6 && p2.lat <= 65e5).length;
  if (noPrefixCount >= threshold) {
    return {
      kind: "zone_unknown",
      suggestedCrs: null,
      label: null,
      zone: null,
      family: null,
      detail: "\u6570\u503C\u50CF\u662F\u65E0\u5E26\u53F7\u7684 CGCS2000 \u9AD8\u65AF-\u514B\u5415\u683C\u6216 WGS84 UTM \u6295\u5F71\u5750\u6807\uFF08\u4E1C\u5750\u6807 6 \u4F4D\u3001\u5317\u5750\u6807 7 \u4F4D\uFF09\u3002\u4EC5\u51ED\u6570\u503C\u65E0\u6CD5\u552F\u4E00\u786E\u5B9A\u5E26\u53F7\uFF0C\u8BF7\u786E\u8BA4\u7814\u7A76\u533A\u6240\u5728\u6295\u5F71\u5E26\u5E76\u6307\u5B9A from\uFF08\u5982 epsg:4548 \u6216 epsg:32650\uFF09\u3002"
    };
  }
  if (points.every((p2) => isWebMercatorRange(p2.lon, p2.lat))) {
    return {
      kind: "web_mercator",
      suggestedCrs: "epsg3857",
      label: "EPSG:3857\uFF08Web \u58A8\u5361\u6258\uFF09",
      zone: null,
      family: "web_mercator",
      detail: "\u6570\u503C\u8303\u56F4\u7B26\u5408 Web \u58A8\u5361\u6258\uFF1A\u8BF7\u6307\u5B9A from=epsg3857 \u540E\u91CD\u8BD5\u3002"
    };
  }
  return {
    kind: "unknown",
    suggestedCrs: null,
    label: null,
    zone: null,
    family: null,
    detail: "\u65E0\u6CD5\u4EC5\u51ED\u6570\u503C\u786E\u5B9A\u5177\u4F53\u6295\u5F71\u5E26\uFF0C\u8BF7\u786E\u8BA4\u539F\u6295\u5F71 EPSG \u4EE3\u7801\u540E\u901A\u8FC7 from \u53C2\u6570\u6307\u5B9A\uFF08\u652F\u6301 EPSG:3857\u3001CGCS2000 3\xB0/6\xB0 \u9AD8\u65AF-\u514B\u5415\u683C\u3001WGS84 UTM\uFF09\u3002"
  };
}

// src/crs.js
var CRS_IDS = Object.freeze(["wgs84", "cgcs2000", "gcj02", "bd09", "epsg3857"]);
var CRS_LABELS = Object.freeze({
  wgs84: "WGS84",
  cgcs2000: "CGCS2000",
  gcj02: "GCJ-02\uFF08\u9AD8\u5FB7/\u817E\u8BAF\uFF09",
  bd09: "BD-09\uFF08\u767E\u5EA6\uFF09",
  epsg3857: "EPSG:3857\uFF08Web \u58A8\u5361\u6258\uFF09"
});
function getCrsLabel(crs) {
  if (!crs) return "\u672A\u6807\u660E";
  return CRS_LABELS[crs] ?? getProjectedCrsLabel(crs) ?? crs;
}
var CRS_SOURCE_NOTES = Object.freeze({
  wgs84: "GPS/\u5317\u6597\u8BBE\u5907\u5B9E\u6D4B\u3001\u91CE\u5916\u91C7\u6837\u3001\u5929\u5730\u56FE\u3001OSM\u3001\u591A\u6570\u8BBA\u6587\u9644\u5F55",
  cgcs2000: "\u56FD\u5BB6 2000 \u5750\u6807\u7CFB\u6210\u679C\u3001\u5929\u5730\u56FE\u3001\u6D4B\u7ED8\u90E8\u95E8\u6570\u636E\uFF08\u4E0E WGS84 \u5DEE\u5F02 < 0.1 m\uFF09",
  gcj02: "\u9AD8\u5FB7/\u817E\u8BAF\u5730\u56FE\u5750\u6807\u62FE\u53D6\u5668\u3001\u90E8\u5206\u56FD\u5185 POI \u4E0E\u5728\u7EBF\u5E95\u56FE\u5BFC\u51FA",
  bd09: "\u767E\u5EA6\u5730\u56FE\u5750\u6807\u62FE\u53D6\u5668\u3001\u767E\u5EA6 POI \u5BFC\u51FA",
  epsg3857: "Web \u58A8\u5361\u6258\u6295\u5F71\u5750\u6807\uFF08\u5355\u4F4D\u4E3A\u7C73\uFF0C\u5E38\u89C1\u4E8E\u7F51\u9875\u5730\u56FE\u5BFC\u51FA\uFF09"
});
var PI = Math.PI;
var A = 6378245;
var EE = 0.006693421622965943;
var X_PI = PI * 3e3 / 180;
var WEB_MERCATOR_R = 6378137;
var WEB_MERCATOR_MAX_LAT = 85.0511287798066;
var EARTH_MEAN_RADIUS_M = 63710088e-1;
function outOfChina(lon, lat) {
  return lon < 72.004 || lon > 137.8347 || lat < 0.8293 || lat > 55.8271;
}
var OFFSET_BOUNDARY_EPS = 1e-9;
function outsideOffsetRegion(lon, lat) {
  return lon < 72.004 - OFFSET_BOUNDARY_EPS || lon > 137.8347 + OFFSET_BOUNDARY_EPS || lat < 0.8293 - OFFSET_BOUNDARY_EPS || lat > 55.8271 + OFFSET_BOUNDARY_EPS;
}
function transformLat(x, y) {
  let ret = -100 + 2 * x + 3 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
  ret += (20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2 / 3;
  ret += (20 * Math.sin(y * PI) + 40 * Math.sin(y / 3 * PI)) * 2 / 3;
  ret += (160 * Math.sin(y / 12 * PI) + 320 * Math.sin(y * PI / 30)) * 2 / 3;
  return ret;
}
function transformLon(x, y) {
  let ret = 300 + x + 2 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
  ret += (20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2 / 3;
  ret += (20 * Math.sin(x * PI) + 40 * Math.sin(x / 3 * PI)) * 2 / 3;
  ret += (150 * Math.sin(x / 12 * PI) + 300 * Math.sin(x / 30 * PI)) * 2 / 3;
  return ret;
}
function gcjDelta(lon, lat) {
  let dLat = transformLat(lon - 105, lat - 35);
  let dLon = transformLon(lon - 105, lat - 35);
  const radLat = lat / 180 * PI;
  let magic = Math.sin(radLat);
  magic = 1 - EE * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = dLat * 180 / (A * (1 - EE) / (magic * sqrtMagic) * PI);
  dLon = dLon * 180 / (A / sqrtMagic * Math.cos(radLat) * PI);
  return [dLon, dLat];
}
function wgs84ToGcj02(lon, lat) {
  if (outsideOffsetRegion(lon, lat)) return [lon, lat];
  const [dLon, dLat] = gcjDelta(lon, lat);
  return [lon + dLon, lat + dLat];
}
function gcj02ToWgs84(lon, lat) {
  let wLon = lon;
  let wLat = lat;
  for (let i = 0; i < 30; i += 1) {
    const [dLon, dLat] = gcjDelta(wLon, wLat);
    const errLon = wLon + dLon - lon;
    const errLat = wLat + dLat - lat;
    wLon -= errLon;
    wLat -= errLat;
    if (Math.abs(errLon) < 1e-12 && Math.abs(errLat) < 1e-12) break;
  }
  if (outsideOffsetRegion(lon, lat) && outsideOffsetRegion(wLon, wLat)) return [lon, lat];
  return [wLon, wLat];
}
function gcj02ToBd09(lon, lat) {
  const z = Math.sqrt(lon * lon + lat * lat) + 2e-5 * Math.sin(lat * X_PI);
  const theta = Math.atan2(lat, lon) + 3e-6 * Math.cos(lon * X_PI);
  return [z * Math.cos(theta) + 65e-4, z * Math.sin(theta) + 6e-3];
}
function bd09ToGcj02(lon, lat) {
  const x = lon - 65e-4;
  const y = lat - 6e-3;
  const z = Math.sqrt(x * x + y * y) - 2e-5 * Math.sin(y * X_PI);
  const theta = Math.atan2(y, x) - 3e-6 * Math.cos(x * X_PI);
  return [z * Math.cos(theta), z * Math.sin(theta)];
}
function wgs84ToWebMercator(lon, lat) {
  const clampedLat = Math.max(-WEB_MERCATOR_MAX_LAT, Math.min(WEB_MERCATOR_MAX_LAT, lat));
  const x = lon * PI / 180 * WEB_MERCATOR_R;
  const y = WEB_MERCATOR_R * Math.log(Math.tan(PI / 4 + clampedLat * PI / 360));
  return [x, y];
}
function webMercatorToWgs84(x, y) {
  const lon = x / WEB_MERCATOR_R * 180 / PI;
  const lat = (2 * Math.atan(Math.exp(y / WEB_MERCATOR_R)) - PI / 2) * (180 / PI);
  return [lon, lat];
}
function isWebMercatorRange(x, y) {
  const limit = 20037508342789244e-9;
  return Number.isFinite(x) && Number.isFinite(y) && Math.abs(x) <= limit && Math.abs(y) <= limit;
}
function normalizeCrsName(input) {
  if (input === null || input === void 0) return null;
  let s = String(input).normalize("NFKC").trim().toLowerCase();
  if (!s) return null;
  s = s.replace(/\s+/g, " ");
  const epsg = /epsg[\s:]+(\d{4,5})/.exec(s)?.[1] ?? /srid\s*[=:]\s*(\d{4,5})/.exec(s)?.[1] ?? /^(\d{4,5})$/.exec(s)?.[1] ?? null;
  if (epsg) {
    if (epsg === "4326") return "wgs84";
    if (epsg === "4490") return "cgcs2000";
    if (epsg === "3857" || epsg === "900913" || epsg === "102100") return "epsg3857";
    return normalizeProjectedCrs(s);
  }
  if (/crs\s*:?\s*84/.test(s)) return "wgs84";
  if (/(pseudo[\s_-]*mercator|web[\s_-]*mercator|webmercator|epsg\s*:?\s*3857|900913|102100|墨卡托)/.test(s)) return "epsg3857";
  const projected = normalizeProjectedCrs(s);
  if (projected) return projected;
  if (/(^|[^a-z])utm([^a-z]|$)|zone[\s_-]*\d+|gauss|kruger|高斯|投影|transverse[\s_-]*mercator|albers|lambert|equal[\s_-]*area/.test(s)) return null;
  if (/(wgs[\s_-]*84|wgs[\s_-]*1984|\bgps\b|原始坐标|地球坐标)/.test(s)) return "wgs84";
  if (/(cgcs[\s_-]*2000|国家\s*2000|2000\s*国家|天地图|china[\s_-]+geodetic[\s_-]+coordinate[\s_-]+system[\s_-]+2000)/.test(s)) return "cgcs2000";
  if (/(gcj[\s_-]*02|高德|腾讯|amap|tencent|火星|mars)/.test(s)) return "gcj02";
  if (/(bd[\s_-]*09|百度|baidu)/.test(s)) return "bd09";
  return null;
}
function extractCrsHintFromText(text) {
  if (text === null || text === void 0) return null;
  const raw = String(text);
  const normalized = raw.normalize("NFKC");
  const epsgInText = /epsg[\s:_-]*(\d{4,5})/i.exec(normalized);
  if (epsgInText) {
    const code = epsgInText[1];
    const mapped = code === "4326" ? "wgs84" : code === "4490" ? "cgcs2000" : code === "3857" ? "epsg3857" : normalizeProjectedCrs(`epsg:${code}`);
    if (mapped) return { crs: mapped, evidence: epsgInText[0].trim() };
  }
  const utmInText = /(?:^|[^a-z])(utm[\s_-]*(?:zone[\s_-]*)?\d{1,2}\s*[ns])(?:$|[^a-z0-9])/i.exec(normalized);
  if (utmInText) {
    const mapped = normalizeProjectedCrs(utmInText[1]);
    if (mapped) return { crs: mapped, evidence: utmInText[1].trim() };
  }
  if (/(utm|gauss[\s_-]*kruger|高斯)/i.test(normalized) && !/(mercator|墨卡托)/i.test(normalized)) return null;
  const patterns = [
    ["gcj02", /(gcj[\s_-]*02|高德|腾讯|amap|tencent|火星坐标|火星)/i],
    ["bd09", /(bd[\s_-]*09|百度|baidu)/i],
    ["cgcs2000", /(cgcs[\s_-]*2000|国家\s*2000|2000\s*国家|天地图)/i],
    ["epsg3857", /(epsg[\s:]*3857|900913|pseudo[\s_-]*mercator|web[\s_-]*mercator|webmercator|web[\s_-]*墨卡托|墨卡托)/i],
    ["wgs84", /(wgs[\s_-]*84|wgs[\s_-]*1984|\bgps\b|epsg[\s:]*4326|crs[\s:]*84)/i]
  ];
  for (const [crs, re] of patterns) {
    const match = re.exec(normalized);
    if (match) return { crs, evidence: match[0].trim() };
  }
  return null;
}
function isGeographic(crs) {
  return crs === "wgs84" || crs === "cgcs2000" || crs === "gcj02" || crs === "bd09";
}
function isSupportedCrs(crs) {
  return CRS_IDS.includes(crs) || isProjectedCrsId(crs);
}
function assertCrs(crs) {
  if (!isSupportedCrs(crs)) {
    throw new Error(`\u4E0D\u652F\u6301\u7684\u5750\u6807\u7CFB\uFF1A${String(crs)}\uFF08\u652F\u6301 ${CRS_IDS.join(" / ")} \u53CA CGCS2000 \u9AD8\u65AF-\u514B\u5415\u683C / WGS84 UTM EPSG \u4EE3\u7801\uFF09`);
  }
}
function toWgs84(lon, lat, from) {
  assertCrs(from);
  if (isProjectedCrsId(from)) return projectedToWgs84(lon, lat, from);
  switch (from) {
    case "wgs84":
    case "cgcs2000":
      return [lon, lat];
    case "gcj02":
      return gcj02ToWgs84(lon, lat);
    case "bd09": {
      const [gLon, gLat] = bd09ToGcj02(lon, lat);
      return gcj02ToWgs84(gLon, gLat);
    }
    case "epsg3857":
      return webMercatorToWgs84(lon, lat);
    default:
      return [lon, lat];
  }
}
function fromWgs84(lon, lat, to) {
  assertCrs(to);
  if (isProjectedCrsId(to)) return wgs84ToProjected(lon, lat, to);
  switch (to) {
    case "wgs84":
    case "cgcs2000":
      return [lon, lat];
    case "gcj02":
      return wgs84ToGcj02(lon, lat);
    case "bd09": {
      const [gLon, gLat] = wgs84ToGcj02(lon, lat);
      return gcj02ToBd09(gLon, gLat);
    }
    case "epsg3857":
      return wgs84ToWebMercator(lon, lat);
    default:
      return [lon, lat];
  }
}
function convertPoint(lon, lat, from, to) {
  assertCrs(from);
  assertCrs(to);
  const fromBase = from === "cgcs2000" ? "wgs84" : from;
  const toBase = to === "cgcs2000" ? "wgs84" : to;
  if (fromBase === toBase) return [lon, lat];
  const [wLon, wLat] = toWgs84(lon, lat, fromBase);
  return fromWgs84(wLon, wLat, toBase);
}
function haversineMeters(lon1, lat1, lon2, lat2) {
  const rad = PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLon / 2);
  const a = s1 * s1 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * s2 * s2;
  return 2 * EARTH_MEAN_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}

// src/columns.js
function normalizeHeader(header) {
  let s = String(header ?? "").normalize("NFKC").trim().toLowerCase();
  s = s.replace(/[（([【{][^）)\]}】]*[）)\]}】}]/g, "");
  s = s.replace(/[\s_\-·./\\:：]+/g, "");
  return s;
}
var LON_CORE = /* @__PURE__ */ new Set(["\u7ECF\u5EA6", "\u4E1C\u7ECF", "lon", "lng", "long", "longitude"]);
var LAT_CORE = /* @__PURE__ */ new Set(["\u7EAC\u5EA6", "\u5317\u7EAC", "lat", "latitude"]);
var XY_LON = /* @__PURE__ */ new Set(["x", "x\u5750\u6807", "xcoord", "easting", "east", "\u4E1C\u5750\u6807", "\u4E1C\u5411", "\u6A2A\u5750\u6807"]);
var XY_LAT = /* @__PURE__ */ new Set(["y", "y\u5750\u6807", "ycoord", "northing", "north", "\u5317\u5750\u6807", "\u5317\u5411", "\u7EB5\u5750\u6807"]);
var CRS_COLUMN_NAMES = /* @__PURE__ */ new Set([
  "crs",
  "\u5750\u6807\u7CFB",
  "\u5750\u6807\u7CFB\u7EDF",
  "\u5750\u6807\u53C2\u8003\u7CFB",
  "coordsys",
  "coordinatesystem",
  "srs",
  "datum",
  "\u57FA\u51C6\u9762",
  "\u7A7A\u95F4\u53C2\u8003",
  "spatialreference",
  "coordcrs",
  "crs\u540D\u79F0",
  "\u5750\u6807\u7CFB\u540D\u79F0"
]);
var LABEL_NAMES = /* @__PURE__ */ new Set([
  "name",
  "\u540D\u79F0",
  "\u5730\u540D",
  "\u5730\u70B9",
  "\u4F4D\u7F6E",
  "\u7AD9\u70B9",
  "\u7AD9\u540D",
  "\u6837\u70B9",
  "\u6837\u70B9\u540D\u79F0",
  "\u91C7\u6837\u70B9",
  "\u91C7\u6837\u70B9\u540D\u79F0",
  "\u70B9\u540D",
  "\u6837\u5730\u540D",
  "site",
  "sitename",
  "station",
  "stationname",
  "location",
  "place",
  "label",
  "title",
  "plot",
  "plotname",
  "sample",
  "samplename"
]);
var ID_NAMES = /* @__PURE__ */ new Set(["id", "\u7F16\u53F7", "\u70B9\u53F7", "\u6837\u70B9\u7F16\u53F7", "\u91C7\u6837\u70B9\u7F16\u53F7", "\u5E8F\u53F7", "no", "code", "siteid", "sampleid"]);
var COMBINED_NAMES = /* @__PURE__ */ new Set([
  "\u5750\u6807",
  "\u5750\u6807\u503C",
  "\u70B9\u4F4D\u5750\u6807",
  "\u91C7\u6837\u70B9\u5750\u6807",
  "\u6D4B\u91CF\u5750\u6807",
  "\u5E73\u9762\u5750\u6807",
  "\u5750\u6807\u4E32",
  "\u70B9\u5750\u6807",
  "\u4F4D\u7F6E\u5750\u6807",
  "\u5730\u7406\u5750\u6807",
  "\u7ECF\u7EAC\u5750\u6807",
  "\u539F\u59CB\u5750\u6807",
  "points",
  "point",
  "loc",
  "location",
  "pos",
  "position",
  "wkt",
  "geometry",
  "geom",
  "wkt\u5750\u6807",
  "wktgeometry",
  "geomwkt",
  "coord",
  "coords",
  "coordinates",
  "rawcoord",
  "rawcoords",
  "coordstr",
  "pointstr",
  "latlon",
  "lonlat",
  "lnglat",
  "latlng"
]);
function isCombinedHeader(n) {
  return /(经纬度|latlon|lonlat|lnglat|latlng|^wkt|^geom)/.test(n) || COMBINED_NAMES.has(n);
}
var NOTE_RE = /(说明|备注|注释|描述|解释|单位|note|remark|comment|desc|description|unit)/;
var LON_SUFFIX_RE = /(lon|lng|longitude|经度|东经)(deg|degrees|degree|decimal|value|val|值|十进制度)$/;
var LAT_SUFFIX_RE = /(lat|latitude|纬度|北纬)(deg|degrees|degree|decimal|value|val|值|十进制度)$/;
function scoreLon(n) {
  if (!n || NOTE_RE.test(n)) return 0;
  if (/(纬度|北纬)/.test(n) && !/(经度|东经)/.test(n)) return 0;
  if (/(^|[^a-z])(lat|latitude|northing)([^a-z]|$)/.test(n) && !/(lon|lng|longitude)/.test(n)) return 0;
  if (LON_CORE.has(n)) return 10;
  if (LON_SUFFIX_RE.test(n)) return 9;
  if (/(经度|东经)/.test(n)) return 8;
  if (/(^|[^a-z])(lon|lng|longitude)([^a-z]|$)/.test(n)) return 8;
  if (XY_LON.has(n)) return 5;
  return 0;
}
function scoreLat(n) {
  if (!n || NOTE_RE.test(n)) return 0;
  if (/(经度|东经)/.test(n) && !/(纬度|北纬)/.test(n)) return 0;
  if (/(^|[^a-z])(lon|lng|longitude|easting)([^a-z]|$)/.test(n) && !/(lat|latitude)/.test(n)) return 0;
  if (LAT_CORE.has(n)) return 10;
  if (LAT_SUFFIX_RE.test(n)) return 9;
  if (/(纬度|北纬)/.test(n)) return 8;
  if (/(^|[^a-z])(lat|latitude)([^a-z]|$)/.test(n)) return 8;
  if (XY_LAT.has(n)) return 5;
  return 0;
}
function detectColumns(headers) {
  const raw = (headers ?? []).map((h) => h === null || h === void 0 ? "" : String(h).trim());
  const norm = raw.map(normalizeHeader);
  const notes = [];
  let lonIndex = null;
  let lonScore = 0;
  let latIndex = null;
  let latScore = 0;
  let crsColumnIndex = null;
  let labelIndex = null;
  let idIndex = null;
  let combinedIndex = null;
  for (let i = 0; i < norm.length; i += 1) {
    const n = norm[i];
    if (!n) continue;
    const combinedHit = isCombinedHeader(n);
    if (combinedIndex === null && combinedHit && !CRS_COLUMN_NAMES.has(n)) {
      combinedIndex = i;
      continue;
    }
    const ls = scoreLon(n);
    const ts = scoreLat(n);
    if (ls > lonScore) {
      lonScore = ls;
      lonIndex = i;
    }
    if (ts > latScore) {
      latScore = ts;
      latIndex = i;
    }
    if (crsColumnIndex === null && (CRS_COLUMN_NAMES.has(n) || /坐标系/.test(n))) crsColumnIndex = i;
    if (labelIndex === null && LABEL_NAMES.has(n)) labelIndex = i;
    if (idIndex === null && ID_NAMES.has(n)) idIndex = i;
  }
  let lonSource = lonIndex === null ? "none" : XY_LON.has(norm[lonIndex]) ? "xy" : "header";
  let latSource = latIndex === null ? "none" : XY_LAT.has(norm[latIndex]) ? "xy" : "header";
  const pushXyNote = () => {
    if (!notes.some((n) => n.includes("X/Y"))) {
      notes.push("\u5217\u540D\u662F X/Y\uFF0C\u6309 X=\u7ECF\u5EA6\uFF08\u4E1C\u5411\uFF09\u3001Y=\u7EAC\u5EA6\uFF08\u5317\u5411\uFF09\u7406\u89E3\uFF1B\u82E5\u5B9E\u9645\u662F\u6295\u5F71\u5750\u6807\u8BF7\u6307\u5B9A\u5750\u6807\u7CFB\u3002");
    }
  };
  if (lonSource === "xy" || latSource === "xy") pushXyNote();
  if (lonIndex === null || latIndex === null) {
    let xIdx = null;
    let yIdx = null;
    for (let i = 0; i < norm.length; i += 1) {
      if (xIdx === null && XY_LON.has(norm[i])) xIdx = i;
      if (yIdx === null && XY_LAT.has(norm[i])) yIdx = i;
    }
    if (lonIndex === null && xIdx !== null && xIdx !== latIndex) {
      lonIndex = xIdx;
      lonSource = "xy";
    }
    if (latIndex === null && yIdx !== null && yIdx !== lonIndex) {
      latIndex = yIdx;
      latSource = "xy";
    }
    if (lonSource === "xy" || latSource === "xy") pushXyNote();
  }
  if (lonIndex === null && latIndex === null) {
    const eIdx = norm.indexOf("e");
    const nIdx = norm.indexOf("n");
    if (eIdx >= 0 && nIdx >= 0 && eIdx !== nIdx) {
      lonIndex = eIdx;
      latIndex = nIdx;
      lonSource = "xy";
      latSource = "xy";
      notes.push(`\u68C0\u6D4B\u5230\u6D4B\u7ED8/\u5E73\u9762\u5750\u6807\u5217\u300C${raw[eIdx]} / ${raw[nIdx]}\u300D\uFF0C\u6309 E=\u4E1C\u5411\u3001N=\u5317\u5411\u7406\u89E3\uFF1B\u82E5\u5B9E\u9645\u662F\u6295\u5F71\u5750\u6807\u8BF7\u786E\u8BA4\u540E\u6307\u5B9A\u5750\u6807\u7CFB\u3002`);
    }
  }
  if (lonIndex !== null && latIndex !== null && lonIndex === latIndex) {
    latIndex = null;
    latSource = "none";
  }
  if ((lonIndex === null || latIndex === null) && combinedIndex !== null) {
    notes.push(`\u68C0\u6D4B\u5230\u5408\u5E76\u5750\u6807\u5217\u300C${raw[combinedIndex]}\u300D\uFF0C\u5C06\u81EA\u52A8\u5C1D\u8BD5\u62C6\u89E3\u4E3A\u7ECF\u5EA6\u3001\u7EAC\u5EA6\u3002`);
  }
  if (labelIndex === null && idIndex !== null) labelIndex = idIndex;
  const hints = [];
  const consider = (text) => {
    const hint = extractCrsHintFromText(text);
    if (hint) hints.push({ ...hint, text });
  };
  if (lonIndex !== null) consider(raw[lonIndex]);
  if (latIndex !== null) consider(raw[latIndex]);
  if (crsColumnIndex !== null && crsColumnIndex !== lonIndex && crsColumnIndex !== latIndex) consider(raw[crsColumnIndex]);
  const distinct = [...new Set(hints.map((h) => h.crs))];
  let headerCrs = null;
  if (distinct.length === 1) {
    const hit = hints.find((h) => h.crs === distinct[0]);
    headerCrs = { crs: hit.crs, evidence: `\u8868\u5934\u300C${hit.text}\u300D\u542B\u300C${hit.evidence}\u300D` };
  } else if (distinct.length > 1) {
    notes.push(`\u8868\u5934\u91CC\u51FA\u73B0\u591A\u4E2A\u5750\u6807\u7CFB\u7EBF\u7D22\uFF08${distinct.join("\u3001")}\uFF09\uFF0C\u65E0\u6CD5\u636E\u6B64\u5224\u65AD\uFF0C\u8BF7\u663E\u5F0F\u6307\u5B9A\u3002`);
  }
  return {
    lonIndex,
    latIndex,
    lonName: lonIndex === null ? null : raw[lonIndex],
    latName: latIndex === null ? null : raw[latIndex],
    lonSource,
    latSource,
    crsColumnIndex,
    crsColumnName: crsColumnIndex === null ? null : raw[crsColumnIndex],
    labelIndex,
    labelName: labelIndex === null ? null : raw[labelIndex],
    combinedIndex,
    combinedName: combinedIndex === null ? null : raw[combinedIndex],
    headerCrs,
    notes
  };
}

// src/geojson.js
function detectGeoJsonCrs(obj) {
  const name2 = obj && typeof obj === "object" ? obj.crs?.properties?.name : void 0;
  if (name2 === void 0 || name2 === null) return { crs: "wgs84", raw: null, unsupported: null };
  const raw = String(name2);
  const normalized = normalizeCrsName(raw);
  if (normalized) return { crs: normalized, raw, unsupported: null };
  return { crs: null, raw, unsupported: raw };
}
function isValidPosition(pos) {
  return Array.isArray(pos) && pos.length >= 2 && typeof pos[0] === "number" && typeof pos[1] === "number";
}
function isPositionLike(node) {
  return Array.isArray(node) && node.length > 0 && node.every((v2) => v2 === null || typeof v2 !== "object");
}
function summarizeGeoJson(obj) {
  const features = listFeatures(obj);
  const typeCounts = {};
  let positionCount = 0;
  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;
  const geometryTypes = /* @__PURE__ */ new Set();
  for (const feature of features) {
    const type = feature?.geometry?.type ?? feature?.type ?? "Unknown";
    geometryTypes.add(type);
    typeCounts[type] = (typeCounts[type] ?? 0) + 1;
    forEachPosition(feature?.geometry ?? feature, (pos) => {
      positionCount += 1;
      if (!isValidPosition(pos)) return;
      minLon = Math.min(minLon, pos[0]);
      maxLon = Math.max(maxLon, pos[0]);
      minLat = Math.min(minLat, pos[1]);
      maxLat = Math.max(maxLat, pos[1]);
    });
  }
  const bbox = positionCount > 0 ? [minLon, minLat, maxLon, maxLat] : null;
  return { featureCount: features.length, positionCount, geometryTypes: [...geometryTypes], typeCounts, bbox };
}
function listFeatures(obj) {
  if (!obj || typeof obj !== "object") {
    throw new GeodoctorError("GEOJSON_INVALID", "GeoJSON \u5185\u5BB9\u4E3A\u7A7A\u6216\u4E0D\u662F\u5BF9\u8C61\u3002");
  }
  if (obj.type === "FeatureCollection") {
    if (!Array.isArray(obj.features)) {
      throw new GeodoctorError("GEOJSON_INVALID", "FeatureCollection \u7F3A\u5C11 features \u6570\u7EC4\u3002");
    }
    return obj.features;
  }
  if (obj.type === "Feature") return [obj];
  if (typeof obj.type === "string" && (obj.type === "Point" || obj.coordinates !== void 0 || obj.geometries !== void 0)) {
    return [{ type: "Feature", geometry: obj, properties: {} }];
  }
  throw new GeodoctorError("GEOJSON_INVALID", "\u65E0\u6CD5\u8BC6\u522B\u7684 GeoJSON \u7C7B\u578B\uFF0C\u9700\u8981 FeatureCollection\u3001Feature \u6216 Geometry\u3002");
}
function forEachPosition(geometry, visit) {
  if (!geometry || typeof geometry !== "object") return;
  if (geometry.type === "GeometryCollection") {
    for (const child of geometry.geometries ?? []) forEachPosition(child, visit);
    return;
  }
  const coords = geometry.coordinates;
  if (coords === void 0) return;
  const walk = (node) => {
    if (!Array.isArray(node)) return;
    if (isPositionLike(node)) {
      visit(node, []);
      return;
    }
    for (const child of node) walk(child);
  };
  walk(coords);
}

// src/parse.js
var import_wellknown = __toESM(require_wellknown(), 1);
var EMPTY_TOKENS = /* @__PURE__ */ new Set(["", "-", "--", "\u2014", "\u2013", "na", "n/a", "null", "none", "nan", "\u65E0", "\u7A7A", "\u7F3A\u5931", "/", "?", "\uFF1F"]);
function normalizeCoordText(input) {
  let s = String(input).replace(/[º˚゜]/g, "\xB0").replace(/\u3000/g, " ");
  s = s.normalize("NFKC");
  s = s.replace(/[\u00a0\u2007\u202f]/g, " ");
  s = s.replace(/′′/g, "\u2033");
  s = s.replace(/[′’‘`']/g, "\u2032");
  s = s.replace(/[″”“"]/g, "\u2033");
  s = s.replace(/[−–—﹣]/g, "-");
  s = s.replace(/东经/g, "E").replace(/西经/g, "W").replace(/北纬/g, "N").replace(/南纬/g, "S");
  s = s.replace(/度/g, "\xB0").replace(/分/g, "\u2032").replace(/秒/g, "\u2033");
  return s;
}
function emptyResult() {
  return { value: null, kind: "empty", direction: null, axisHint: null, hasDirection: false };
}
function invalidResult(reason, direction = null, axisHint = null) {
  return { value: null, kind: "invalid", reason, direction, axisHint, hasDirection: direction !== null };
}
function signedDirection(minusSign, direction) {
  if (direction === "W" || direction === "S") return -1;
  return minusSign === -1 ? -1 : 1;
}
function directionOf(letter) {
  const d = letter.toUpperCase();
  return { direction: d, axisHint: d === "E" || d === "W" ? "lon" : "lat" };
}
function parseMarkedDms(body) {
  const m = /^([+-]?)\s*(\d+(?:\.\d+)?)\s*°(?:\s*(?:(\d+(?:\.\d+)?)\s*[′']?)?\s*(?:(\d+(?:\.\d+)?)\s*[″"]?)?)?$/.exec(body);
  if (!m) return null;
  const degRaw = m[2];
  const minRaw = m[3];
  const secRaw = m[4];
  if (minRaw === void 0 && secRaw === void 0 && degRaw.includes(".")) return null;
  const deg = Number(degRaw);
  const min = minRaw === void 0 ? 0 : Number(minRaw);
  const sec = secRaw === void 0 ? 0 : Number(secRaw);
  if (![deg, min, sec].every(Number.isFinite)) return { error: "not_finite" };
  if ((minRaw !== void 0 || secRaw !== void 0) && degRaw.includes(".")) return { error: "mixed_dms" };
  if (min < 0 || min >= 60) return { error: "minutes_out_of_range" };
  if (sec < 0 || sec > 60) return { error: "seconds_out_of_range" };
  const total = deg + min / 60 + sec / 3600;
  if (total > 180) return { error: "degrees_out_of_range" };
  return { magnitude: total, minusSign: m[1] === "-" ? -1 : 1 };
}
function parseBareDms(body) {
  const parts = body.trim().split(/[\s:：]+/);
  if (parts.length !== 3) return null;
  const [a, b, c2] = parts;
  if (!/^[+-]?\d{1,3}$/.test(a) || !/^\d{1,3}$/.test(b) || !/^\d{1,3}(?:\.\d+)?$/.test(c2)) return null;
  const minusSign = a.startsWith("-") ? -1 : 1;
  const deg = Math.abs(Number(a));
  const min = Number(b);
  const sec = Number(c2);
  if (min >= 60) return { error: "minutes_out_of_range" };
  if (sec > 60) return { error: "seconds_out_of_range" };
  const total = deg + min / 60 + sec / 3600;
  if (total > 180) return { error: "degrees_out_of_range" };
  return { magnitude: total, minusSign };
}
function parseCoordValue(raw) {
  if (raw === null || raw === void 0) return emptyResult();
  if (typeof raw === "number") {
    if (!Number.isFinite(raw)) return invalidResult("not_finite");
    return { value: raw, kind: "decimal", direction: null, axisHint: null, hasDirection: false };
  }
  if (typeof raw === "boolean") return invalidResult("not_a_number");
  let s = normalizeCoordText(raw).trim();
  if (EMPTY_TOKENS.has(s.toLowerCase())) return emptyResult();
  let direction = null;
  let axisHint = null;
  let m = /^([NSEW])\s*[:：]?\s*(.+)$/i.exec(s);
  if (m) {
    ({ direction, axisHint } = directionOf(m[1]));
    s = m[2].trim();
  } else {
    m = /^(.+?)\s*([NSEW])$/i.exec(s);
    if (m) {
      ({ direction, axisHint } = directionOf(m[2]));
      s = m[1].trim();
    }
  }
  if (s === "") return invalidResult("unrecognized_format", direction, axisHint);
  const marked = parseMarkedDms(s);
  if (marked) {
    if (marked.error) return invalidResult(marked.error, direction, axisHint);
    const sign = signedDirection(marked.minusSign, direction);
    return { value: sign * marked.magnitude, kind: "dms", direction, axisHint, hasDirection: direction !== null };
  }
  const bare = parseBareDms(s);
  if (bare) {
    if (bare.error) return invalidResult(bare.error, direction, axisHint);
    const sign = signedDirection(bare.minusSign, direction);
    return { value: sign * bare.magnitude, kind: "dms", direction, axisHint, hasDirection: direction !== null };
  }
  const decimalBody = s.endsWith("\xB0") ? s.slice(0, -1).trim() : s;
  const dec = /^([+-]?)\s*((?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)$/.exec(decimalBody);
  if (dec) {
    const n = Number(dec[2]);
    if (!Number.isFinite(n)) return invalidResult("not_finite", direction, axisHint);
    const sign = signedDirection(dec[1] === "-" ? -1 : 1, direction);
    return { value: sign * Math.abs(n), kind: "decimal", direction, axisHint, hasDirection: direction !== null };
  }
  return invalidResult("unrecognized_format", direction, axisHint);
}
function decimalPlacesOf(raw) {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw)) return 0;
    const s2 = String(raw);
    const m2 = /^([+-]?\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(s2);
    if (!m2) return 0;
    let places2 = (m2[2] ?? "").length;
    if (m2[3]) places2 -= Number(m2[3]);
    return Math.max(0, places2);
  }
  if (typeof raw !== "string") return null;
  let s = normalizeCoordText(raw).trim();
  s = s.replace(/°/g, "").trim();
  const m = /^([NSEW])?\s*([+-]?)(?:(\d+)(?:\.(\d+))?|\.(\d+))(?:[eE]([+-]?\d+))?\s*([NSEW])?$/i.exec(s);
  if (!m) return null;
  let places = m[4] !== void 0 ? m[4].length : m[5] !== void 0 ? m[5].length : 0;
  if (m[6]) places -= Number(m[6]);
  return Math.max(0, places);
}
function parseCombinedCoord(raw) {
  if (raw === null || raw === void 0) return { kind: "empty", lonRaw: "", latRaw: "" };
  let s = normalizeCoordText(raw).trim();
  if (EMPTY_TOKENS.has(s.toLowerCase())) return { kind: "empty", lonRaw: "", latRaw: "" };
  let srid = null;
  let wktBody = s;
  const sridMatch = /^srid\s*=\s*(\d+)\s*;\s*(.+)$/i.exec(s);
  if (sridMatch) {
    srid = sridMatch[1];
    wktBody = sridMatch[2].trim();
  }
  if (/^point(?:\s+[zm]{1,2})?\s*\(/i.test(wktBody)) {
    const geom = (0, import_wellknown.parse)(wktBody);
    if (geom && geom.type === "Point" && Array.isArray(geom.coordinates) && geom.coordinates.length >= 2) {
      const [lon, lat] = geom.coordinates;
      if (Number.isFinite(lon) && Number.isFinite(lat)) {
        return { kind: "pair", lonRaw: String(lon), latRaw: String(lat), srid, format: srid ? "ewkt" : "wkt" };
      }
    }
    return { kind: "invalid", lonRaw: String(raw), latRaw: "" };
  }
  const labeledLon = /(?:经[度°]|lon|lng|longitude|E)\s*[:=：]\s*([+-]?\d+(?:\.\d+)?(?:\s*°[^,;，；\s]*)?)/i.exec(s);
  const labeledLat = /(?:纬[度°]|lat|latitude|N)\s*[:=：]\s*([+-]?\d+(?:\.\d+)?(?:\s*°[^,;，；\s]*)?)/i.exec(s);
  if (labeledLon && labeledLat) {
    const p1 = parseCoordValue(labeledLon[1]);
    const p2 = parseCoordValue(labeledLat[1]);
    if (p1.value !== null && p2.value !== null && p1.kind !== "invalid" && p2.kind !== "invalid") {
      return { kind: "pair", lonRaw: labeledLon[1].trim(), latRaw: labeledLat[1].trim(), srid: null, format: "labeled" };
    }
  }
  if (s.startsWith("(") && s.endsWith(")") || s.startsWith("[") && s.endsWith("]") || s.startsWith("\uFF08") && s.endsWith("\uFF09")) {
    s = s.slice(1, -1).trim();
  }
  const sepParts = s.split(/[,;，；、|]+/).map((p2) => p2.trim()).filter(Boolean);
  if (sepParts.length === 2) {
    const p1 = parseCoordValue(sepParts[0]);
    const p2 = parseCoordValue(sepParts[1]);
    if (p1.value !== null && p2.value !== null && p1.kind !== "invalid" && p2.kind !== "invalid") {
      return { kind: "pair", lonRaw: sepParts[0], latRaw: sepParts[1], srid: null, format: "delimited" };
    }
  }
  const wsParts = s.split(/\s+/).filter(Boolean);
  if (wsParts.length === 2) {
    const p1 = parseCoordValue(wsParts[0]);
    const p2 = parseCoordValue(wsParts[1]);
    if (p1.value !== null && p2.value !== null && p1.kind !== "invalid" && p2.kind !== "invalid") {
      return { kind: "pair", lonRaw: wsParts[0], latRaw: wsParts[1], srid: null, format: "whitespace" };
    }
  }
  return { kind: "invalid", lonRaw: String(raw), latRaw: "" };
}

// src/adapters/kml-gpx.js
var import_xmldom = __toESM(require_lib(), 1);

// node_modules/@tmcw/togeojson/dist/togeojson.es.mjs
function $(element, tagName) {
  return Array.from(element.getElementsByTagName(tagName));
}
function normalizeId(id) {
  return id[0] === "#" ? id : `#${id}`;
}
function $ns(element, tagName, ns) {
  return Array.from(element.getElementsByTagNameNS(ns, tagName));
}
function hasValues(arrays) {
  return arrays.some((values) => values.some((value) => value !== null));
}
function nodeVal(node) {
  node?.normalize();
  return node?.textContent || "";
}
function get1(node, tagName, callback) {
  const n = node.getElementsByTagName(tagName);
  const result = n.length ? n[0] : null;
  if (result && callback)
    callback(result);
  return result;
}
function get(node, tagName, callback) {
  const properties = {};
  if (!node)
    return properties;
  const n = node.getElementsByTagName(tagName);
  const result = n.length ? n[0] : null;
  if (result && callback) {
    return callback(result, properties);
  }
  return properties;
}
function val1(node, tagName, callback) {
  const val = nodeVal(get1(node, tagName));
  if (val && callback)
    return callback(val) || {};
  return {};
}
function $num(node, tagName, callback) {
  const val = Number.parseFloat(nodeVal(get1(node, tagName)));
  if (Number.isNaN(val))
    return void 0;
  if (val && callback)
    return callback(val) || {};
  return {};
}
function num1(node, tagName, callback) {
  const val = Number.parseFloat(nodeVal(get1(node, tagName)));
  if (Number.isNaN(val))
    return void 0;
  if (callback)
    callback(val);
  return val;
}
function getMulti(node, propertyNames) {
  const properties = {};
  for (const property of propertyNames) {
    val1(node, property, (val) => {
      properties[property] = val;
    });
  }
  return properties;
}
function isElement(node) {
  return node?.nodeType === 1;
}
function getExtensions(node) {
  let values = [];
  if (node === null)
    return values;
  for (const child of Array.from(node.childNodes)) {
    if (!isElement(child))
      continue;
    const name2 = abbreviateName(child.nodeName);
    if (name2 === "gpxtpx:TrackPointExtension") {
      values = values.concat(getExtensions(child));
    } else {
      const val = nodeVal(child);
      values.push([name2, parseNumeric(val)]);
    }
  }
  return values;
}
function abbreviateName(name2) {
  return ["heart", "gpxtpx:hr", "hr"].includes(name2) ? "heart" : name2;
}
function parseNumeric(val) {
  const num = Number.parseFloat(val);
  return Number.isNaN(num) ? val : num;
}
function coordPair$1(node) {
  const ll = [
    Number.parseFloat(node.getAttribute("lon") || ""),
    Number.parseFloat(node.getAttribute("lat") || "")
  ];
  if (Number.isNaN(ll[0]) || Number.isNaN(ll[1])) {
    return null;
  }
  num1(node, "ele", (val) => {
    ll.push(val);
  });
  const time = get1(node, "time");
  return {
    coordinates: ll,
    time: time ? nodeVal(time) : null,
    extendedValues: getExtensions(get1(node, "extensions"))
  };
}
function getLineStyle(node) {
  return get(node, "line", (lineStyle) => {
    const val = Object.assign({}, val1(lineStyle, "color", (color) => {
      return { stroke: `#${color}` };
    }), $num(lineStyle, "opacity", (opacity) => {
      return { "stroke-opacity": opacity };
    }), $num(lineStyle, "width", (width) => {
      return { "stroke-width": width * 96 / 25.4 };
    }));
    return val;
  });
}
var POINT_CONTAINERS = ["trkseg", "rtept"];
function children(node, tagName) {
  return Array.from(node.childNodes).filter((child) => isElement(child) && child.tagName === tagName);
}
function childValues(node, propertyNames) {
  const properties = {};
  for (const property of propertyNames) {
    const val = nodeVal(children(node, property)[0] || null);
    if (val)
      properties[property] = val;
  }
  return properties;
}
function isInPoint(node, child) {
  for (let parent = child.parentNode; parent && parent !== node; parent = parent.parentNode) {
    if (isElement(parent) && POINT_CONTAINERS.includes(parent.localName))
      return true;
  }
  return false;
}
function extractProperties(ns, node) {
  const properties = childValues(node, [
    "name",
    "cmt",
    "desc",
    "type",
    "time",
    "keywords"
  ]);
  for (const [n, url] of ns) {
    for (const child of Array.from(node.getElementsByTagNameNS(url, "*"))) {
      if (isInPoint(node, child))
        continue;
      properties[child.tagName.replace(":", "_")] = nodeVal(child)?.trim();
    }
  }
  const links = children(node, "link");
  if (links.length) {
    properties.links = links.map((link) => Object.assign({ href: link.getAttribute("href") }, childValues(link, ["text", "type"])));
  }
  return properties;
}
function getPoints$1(node, pointname) {
  const pts = $(node, pointname);
  const line = [];
  const times = [];
  const extendedValues = {};
  for (let i = 0; i < pts.length; i++) {
    const c2 = coordPair$1(pts[i]);
    if (!c2) {
      continue;
    }
    line.push(c2.coordinates);
    times.push(c2.time || null);
    for (const [name2, val] of c2.extendedValues) {
      const plural = name2 === "heart" ? name2 : `${name2.replace("gpxtpx:", "")}s`;
      if (!extendedValues[plural]) {
        extendedValues[plural] = Array(pts.length).fill(null);
      }
      extendedValues[plural][line.length - 1] = val;
    }
  }
  if (line.length < 2)
    return;
  for (const name2 in extendedValues) {
    extendedValues[name2].length = line.length;
  }
  return {
    line,
    times,
    extendedValues
  };
}
function getRoute(ns, node) {
  const line = getPoints$1(node, "rtept");
  if (!line)
    return;
  return {
    type: "Feature",
    properties: Object.assign({ _gpxType: "rte" }, extractProperties(ns, node), getLineStyle(get1(node, "extensions"))),
    geometry: {
      type: "LineString",
      coordinates: line.line
    }
  };
}
function getTrack(ns, node) {
  const segments = $(node, "trkseg");
  const track = [];
  const times = [];
  const extractedLines = [];
  for (const segment of segments) {
    const line = getPoints$1(segment, "trkpt");
    if (line) {
      extractedLines.push(line);
      times.push(line.times);
    }
  }
  if (extractedLines.length === 0)
    return null;
  const multi = extractedLines.length > 1;
  const properties = Object.assign({ _gpxType: "trk" }, extractProperties(ns, node), getLineStyle(get1(node, "extensions")), hasValues(times) ? {
    coordinateProperties: {
      times: multi ? times : times[0]
    }
  } : {});
  for (let i = 0; i < extractedLines.length; i++) {
    const line = extractedLines[i];
    track.push(line.line);
    if (!properties.coordinateProperties) {
      properties.coordinateProperties = {};
    }
    const props = properties.coordinateProperties;
    for (const [name2, val] of Object.entries(line.extendedValues)) {
      if (multi) {
        if (!props[name2]) {
          props[name2] = extractedLines.map((line2) => new Array(line2.line.length).fill(null));
        }
        props[name2][i] = val;
      } else {
        props[name2] = val;
      }
    }
  }
  return {
    type: "Feature",
    properties,
    geometry: multi ? {
      type: "MultiLineString",
      coordinates: track
    } : {
      type: "LineString",
      coordinates: track[0]
    }
  };
}
function getPoint(ns, node) {
  const properties = Object.assign(extractProperties(ns, node), getMulti(node, ["sym"]));
  const pair = coordPair$1(node);
  if (!pair)
    return null;
  return {
    type: "Feature",
    properties,
    geometry: {
      type: "Point",
      coordinates: pair.coordinates
    }
  };
}
function* gpxGen(node) {
  const n = node;
  const GPXX = "gpxx";
  const GPXX_URI = "http://www.garmin.com/xmlschemas/GpxExtensions/v3";
  const ns = [[GPXX, GPXX_URI]];
  const attrs = n.getElementsByTagName("gpx")[0]?.attributes;
  if (attrs) {
    for (const attr of Array.from(attrs)) {
      if (attr.name?.startsWith("xmlns:") && attr.value !== GPXX_URI) {
        ns.push([attr.name, attr.value]);
      }
    }
  }
  for (const track of $(n, "trk")) {
    const feature = getTrack(ns, track);
    if (feature)
      yield feature;
  }
  for (const route of $(n, "rte")) {
    const feature = getRoute(ns, route);
    if (feature)
      yield feature;
  }
  for (const waypoint of $(n, "wpt")) {
    const point = getPoint(ns, waypoint);
    if (point)
      yield point;
  }
}
function gpx(node) {
  return {
    type: "FeatureCollection",
    features: Array.from(gpxGen(node))
  };
}
function fixColor(v2, prefix) {
  const properties = {};
  const colorProp = prefix === "stroke" || prefix === "fill" ? prefix : `${prefix}-color`;
  if (v2[0] === "#") {
    v2 = v2.substring(1);
  }
  if (v2.length === 6 || v2.length === 3) {
    properties[colorProp] = `#${v2}`;
  } else if (v2.length === 8) {
    properties[`${prefix}-opacity`] = Number.parseInt(v2.substring(0, 2), 16) / 255;
    properties[colorProp] = `#${v2.substring(6, 8)}${v2.substring(4, 6)}${v2.substring(2, 4)}`;
  }
  return properties;
}
function numericProperty(node, source, target) {
  const properties = {};
  num1(node, source, (val) => {
    properties[target] = val;
  });
  return properties;
}
function getColor(node, output) {
  return get(node, "color", (elem) => fixColor(nodeVal(elem), output));
}
function extractIconHref(node) {
  return get(node, "Icon", (icon, properties) => {
    val1(icon, "href", (href) => {
      properties.icon = href;
    });
    return properties;
  });
}
function extractIcon(node) {
  return get(node, "IconStyle", (iconStyle) => {
    return Object.assign(getColor(iconStyle, "icon"), numericProperty(iconStyle, "scale", "icon-scale"), numericProperty(iconStyle, "heading", "icon-heading"), get(iconStyle, "hotSpot", (hotspot) => {
      const left = Number.parseFloat(hotspot.getAttribute("x") || "");
      const top = Number.parseFloat(hotspot.getAttribute("y") || "");
      const xunits = hotspot.getAttribute("xunits") || "";
      const yunits = hotspot.getAttribute("yunits") || "";
      if (!Number.isNaN(left) && !Number.isNaN(top))
        return {
          "icon-offset": [left, top],
          "icon-offset-units": [xunits, yunits]
        };
      return {};
    }), extractIconHref(iconStyle));
  });
}
function extractLabel(node) {
  return get(node, "LabelStyle", (labelStyle) => {
    return Object.assign(getColor(labelStyle, "label"), numericProperty(labelStyle, "scale", "label-scale"));
  });
}
function extractLine(node) {
  return get(node, "LineStyle", (lineStyle) => {
    return Object.assign(getColor(lineStyle, "stroke"), numericProperty(lineStyle, "width", "stroke-width"));
  });
}
function extractPoly(node) {
  return get(node, "PolyStyle", (polyStyle, properties) => {
    return Object.assign(properties, get(polyStyle, "color", (elem) => fixColor(nodeVal(elem), "fill")), val1(polyStyle, "fill", (fill) => {
      if (fill === "0")
        return { "fill-opacity": 0 };
    }), val1(polyStyle, "outline", (outline) => {
      if (outline === "0")
        return { "stroke-opacity": 0 };
    }));
  });
}
function extractStyle(node) {
  return Object.assign({}, extractPoly(node), extractLine(node), extractLabel(node), extractIcon(node));
}
var removeSpace = /\s*/g;
var trimSpace = /^\s*|\s*$/g;
var splitSpace = /\s+/;
function coord1(value) {
  return value.replace(removeSpace, "").split(",").map(Number.parseFloat).filter((num) => !Number.isNaN(num)).slice(0, 3);
}
function coord(value) {
  return value.replace(trimSpace, "").split(splitSpace).map(coord1).filter((coord2) => {
    return coord2.length >= 2;
  });
}
function gxCoords(node) {
  let elems = $(node, "coord");
  if (elems.length === 0) {
    elems = $ns(node, "coord", "*");
  }
  const coordinates = elems.map((elem) => {
    return nodeVal(elem).split(" ").map(Number.parseFloat);
  });
  if (coordinates.length === 0) {
    return null;
  }
  return {
    geometry: coordinates.length >= 2 ? {
      type: "LineString",
      coordinates
    } : {
      type: "Point",
      coordinates: coordinates[0]
    },
    times: $(node, "when").map((elem) => nodeVal(elem))
  };
}
function fixRing(ring) {
  if (ring.length === 0)
    return ring;
  const first = ring[0];
  const last = ring[ring.length - 1];
  let equal = true;
  for (let i = 0; i < Math.max(first.length, last.length); i++) {
    if (first[i] !== last[i]) {
      equal = false;
      break;
    }
  }
  if (!equal) {
    return ring.concat([ring[0]]);
  }
  return ring;
}
function getCoordinates(node) {
  return nodeVal(get1(node, "coordinates"));
}
function getGeometry(node) {
  let geometries = [];
  let coordTimes = [];
  for (let i = 0; i < node.childNodes.length; i++) {
    const child = node.childNodes.item(i);
    if (isElement(child)) {
      switch (child.tagName) {
        case "MultiGeometry":
        case "MultiTrack":
        case "gx:MultiTrack": {
          const childGeometries = getGeometry(child);
          geometries = geometries.concat(childGeometries.geometries);
          coordTimes = coordTimes.concat(childGeometries.coordTimes);
          break;
        }
        case "Point": {
          const coordinates = coord1(getCoordinates(child));
          if (coordinates.length >= 2) {
            geometries.push({
              type: "Point",
              coordinates
            });
          }
          break;
        }
        case "LinearRing":
        case "LineString": {
          const coordinates = coord(getCoordinates(child));
          if (coordinates.length >= 2) {
            geometries.push({
              type: "LineString",
              coordinates
            });
          }
          break;
        }
        case "Polygon": {
          const coords = [];
          for (const linearRing of $(child, "LinearRing")) {
            const ring = fixRing(coord(getCoordinates(linearRing)));
            if (ring.length >= 4) {
              coords.push(ring);
            }
          }
          if (coords.length) {
            geometries.push({
              type: "Polygon",
              coordinates: coords
            });
          }
          break;
        }
        case "Track":
        case "gx:Track": {
          const gx = gxCoords(child);
          if (!gx)
            break;
          const { times, geometry } = gx;
          geometries.push(geometry);
          if (times.length)
            coordTimes.push(times);
          break;
        }
      }
    }
  }
  return {
    geometries,
    coordTimes
  };
}
var toNumber = (x) => Number(x);
var typeConverters = {
  string: (x) => x,
  int: toNumber,
  uint: toNumber,
  short: toNumber,
  ushort: toNumber,
  float: toNumber,
  double: toNumber,
  // xsd:boolean: "true" or "1" is true, "false" or "0" is false
  bool: (x) => ["true", "1"].includes(x.trim().toLowerCase())
};
function extractExtendedData(node, schema) {
  return get(node, "ExtendedData", (extendedData, properties) => {
    for (const data of $(extendedData, "Data")) {
      properties[data.getAttribute("name") || ""] = nodeVal(get1(data, "value"));
    }
    for (const simpleData of $(extendedData, "SimpleData")) {
      const name2 = simpleData.getAttribute("name") || "";
      const typeConverter = schema[name2] || typeConverters.string;
      properties[name2] = typeConverter(nodeVal(simpleData));
    }
    return properties;
  });
}
function getMaybeHTMLDescription(node) {
  const descriptionNode = get1(node, "description");
  for (const c2 of Array.from(descriptionNode?.childNodes || [])) {
    if (c2.nodeType === 4) {
      return {
        description: {
          "@type": "html",
          value: nodeVal(c2)
        }
      };
    }
  }
  return {};
}
function extractTimeSpan(node) {
  return get(node, "TimeSpan", (timeSpan) => {
    return {
      timespan: {
        begin: nodeVal(get1(timeSpan, "begin")),
        end: nodeVal(get1(timeSpan, "end"))
      }
    };
  });
}
function extractTimeStamp(node) {
  return get(node, "TimeStamp", (timeStamp) => {
    return { timestamp: nodeVal(get1(timeStamp, "when")) };
  });
}
function extractCascadedStyle(node, styleMap) {
  return val1(node, "styleUrl", (styleUrl) => {
    styleUrl = normalizeId(styleUrl);
    if (styleMap[styleUrl]) {
      return Object.assign({ styleUrl }, styleMap[styleUrl]);
    }
    return { styleUrl };
  });
}
var AltitudeMode;
(function(AltitudeMode2) {
  AltitudeMode2["ABSOLUTE"] = "absolute";
  AltitudeMode2["RELATIVE_TO_GROUND"] = "relativeToGround";
  AltitudeMode2["CLAMP_TO_GROUND"] = "clampToGround";
  AltitudeMode2["CLAMP_TO_SEAFLOOR"] = "clampToSeaFloor";
  AltitudeMode2["RELATIVE_TO_SEAFLOOR"] = "relativeToSeaFloor";
})(AltitudeMode || (AltitudeMode = {}));
function processAltitudeMode(mode) {
  switch (mode?.textContent) {
    case AltitudeMode.ABSOLUTE:
      return AltitudeMode.ABSOLUTE;
    case AltitudeMode.CLAMP_TO_GROUND:
      return AltitudeMode.CLAMP_TO_GROUND;
    case AltitudeMode.CLAMP_TO_SEAFLOOR:
      return AltitudeMode.CLAMP_TO_SEAFLOOR;
    case AltitudeMode.RELATIVE_TO_GROUND:
      return AltitudeMode.RELATIVE_TO_GROUND;
    case AltitudeMode.RELATIVE_TO_SEAFLOOR:
      return AltitudeMode.RELATIVE_TO_SEAFLOOR;
  }
  return null;
}
function getGroundOverlayBox(node) {
  const latLonQuad = get1(node, "gx:LatLonQuad");
  if (latLonQuad) {
    const ring = fixRing(coord(getCoordinates(node)));
    return {
      geometry: {
        type: "Polygon",
        coordinates: [ring]
      }
    };
  }
  return getLatLonBox(node);
}
var DEGREES_TO_RADIANS = Math.PI / 180;
function rotateBox(bbox, coordinates, rotation) {
  const center = [(bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2];
  return [
    coordinates[0].map((coordinate) => {
      const dy = coordinate[1] - center[1];
      const dx = coordinate[0] - center[0];
      const distance = Math.sqrt(dy ** 2 + dx ** 2);
      const angle = Math.atan2(dy, dx) + rotation * DEGREES_TO_RADIANS;
      return [
        center[0] + Math.cos(angle) * distance,
        center[1] + Math.sin(angle) * distance
      ];
    })
  ];
}
function getLatLonBox(node) {
  const latLonBox = get1(node, "LatLonBox");
  if (latLonBox) {
    const north = num1(latLonBox, "north");
    const west = num1(latLonBox, "west");
    const east = num1(latLonBox, "east");
    const south = num1(latLonBox, "south");
    const rotation = num1(latLonBox, "rotation");
    if (typeof north === "number" && typeof south === "number" && typeof west === "number" && typeof east === "number") {
      const bbox = [west, south, east, north];
      let coordinates = [
        [
          [west, north],
          // top left
          [east, north],
          // top right
          [east, south],
          // top right
          [west, south],
          // bottom left
          [west, north]
          // top left (again)
        ]
      ];
      if (typeof rotation === "number") {
        coordinates = rotateBox(bbox, coordinates, rotation);
      }
      return {
        bbox,
        geometry: {
          type: "Polygon",
          coordinates
        }
      };
    }
  }
  return null;
}
function getGroundOverlay(node, styleMap, schema, options) {
  const box = getGroundOverlayBox(node);
  const geometry = box?.geometry || null;
  if (!geometry && options.skipNullGeometry) {
    return null;
  }
  const feature = {
    type: "Feature",
    geometry,
    properties: Object.assign(
      /**
       * Related to
       * https://gist.github.com/tmcw/037a1cb6660d74a392e9da7446540f46
       */
      { "@geometry-type": "groundoverlay" },
      getMulti(node, [
        "name",
        "address",
        "visibility",
        "open",
        "phoneNumber",
        "description"
      ]),
      getMaybeHTMLDescription(node),
      extractCascadedStyle(node, styleMap),
      extractStyle(node),
      extractIconHref(node),
      extractExtendedData(node, schema),
      extractTimeSpan(node),
      extractTimeStamp(node)
    )
  };
  if (box?.bbox) {
    feature.bbox = box.bbox;
  }
  if (feature.properties?.visibility !== void 0) {
    feature.properties.visibility = feature.properties.visibility !== "0";
  }
  const id = node.getAttribute("id");
  if (id !== null && id !== "")
    feature.id = id;
  return feature;
}
function getNetworkLinkRegion(node) {
  const region = get1(node, "Region");
  if (region) {
    return {
      coordinateBox: getLatLonAltBox(region),
      lod: getLod(node)
    };
  }
  return null;
}
function getLod(node) {
  const lod = get1(node, "Lod");
  if (lod) {
    return [
      num1(lod, "minLodPixels") ?? -1,
      num1(lod, "maxLodPixels") ?? -1,
      num1(lod, "minFadeExtent") ?? null,
      num1(lod, "maxFadeExtent") ?? null
    ];
  }
  return null;
}
function getLatLonAltBox(node) {
  const latLonAltBox = get1(node, "LatLonAltBox");
  if (latLonAltBox) {
    const north = num1(latLonAltBox, "north");
    const west = num1(latLonAltBox, "west");
    const east = num1(latLonAltBox, "east");
    const south = num1(latLonAltBox, "south");
    const altitudeMode = processAltitudeMode(get1(latLonAltBox, "altitudeMode") || get1(latLonAltBox, "gx:altitudeMode"));
    if (altitudeMode) {
      console.debug("Encountered an unsupported feature of KML for togeojson: please contact developers for support of altitude mode.");
    }
    if (typeof north === "number" && typeof south === "number" && typeof west === "number" && typeof east === "number") {
      const bbox = [west, south, east, north];
      const coordinates = [
        [
          [west, north],
          // top left
          [east, north],
          // top right
          [east, south],
          // top right
          [west, south],
          // bottom left
          [west, north]
          // top left (again)
        ]
      ];
      return {
        bbox,
        geometry: {
          type: "Polygon",
          coordinates
        }
      };
    }
  }
  return null;
}
function getLinkObject(node) {
  const linkObj = get1(node, "Link");
  if (linkObj) {
    return getMulti(linkObj, [
      "href",
      "refreshMode",
      "refreshInterval",
      "viewRefreshMode",
      "viewRefreshTime",
      "viewBoundScale",
      "viewFormat",
      "httpQuery"
    ]);
  }
  return {};
}
function getNetworkLink(node, styleMap, schema, options) {
  const box = getNetworkLinkRegion(node);
  const geometry = box?.coordinateBox?.geometry || null;
  if (!geometry && options.skipNullGeometry) {
    return null;
  }
  const feature = {
    type: "Feature",
    geometry,
    properties: Object.assign(
      /**
       * Related to
       * https://gist.github.com/tmcw/037a1cb6660d74a392e9da7446540f46
       */
      { "@geometry-type": "networklink" },
      getMulti(node, [
        "name",
        "address",
        "visibility",
        "open",
        "phoneNumber",
        "styleUrl",
        "refreshVisibility",
        "flyToView",
        "description"
      ]),
      getMaybeHTMLDescription(node),
      extractCascadedStyle(node, styleMap),
      extractStyle(node),
      extractIconHref(node),
      extractExtendedData(node, schema),
      extractTimeSpan(node),
      extractTimeStamp(node),
      getLinkObject(node),
      box?.lod ? { lod: box.lod } : {}
    )
  };
  if (box?.coordinateBox?.bbox) {
    feature.bbox = box.coordinateBox.bbox;
  }
  if (feature.properties?.visibility !== void 0) {
    feature.properties.visibility = feature.properties.visibility !== "0";
  }
  const id = node.getAttribute("id");
  if (id !== null && id !== "")
    feature.id = id;
  return feature;
}
function geometryListToGeometry(geometries) {
  return geometries.length === 0 ? null : geometries.length === 1 ? geometries[0] : {
    type: "GeometryCollection",
    geometries
  };
}
function getPlacemark(node, styleMap, schema, options) {
  const { coordTimes, geometries } = getGeometry(node);
  const geometry = geometryListToGeometry(geometries);
  if (!geometry && options.skipNullGeometry) {
    return null;
  }
  const feature = {
    type: "Feature",
    geometry,
    properties: Object.assign(getMulti(node, [
      "name",
      "address",
      "visibility",
      "open",
      "phoneNumber",
      "description"
    ]), getMaybeHTMLDescription(node), extractCascadedStyle(node, styleMap), extractStyle(node), extractExtendedData(node, schema), extractTimeSpan(node), extractTimeStamp(node), coordTimes.length ? {
      coordinateProperties: {
        times: coordTimes.length === 1 ? coordTimes[0] : coordTimes
      }
    } : {})
  };
  if (feature.properties?.visibility !== void 0) {
    feature.properties.visibility = feature.properties.visibility !== "0";
  }
  const id = node.getAttribute("id");
  if (id !== null && id !== "")
    feature.id = id;
  return feature;
}
function getStyleId(style) {
  let id = style.getAttribute("id");
  const parentNode = style.parentNode;
  if (!id && isElement(parentNode) && parentNode.localName === "CascadingStyle") {
    id = parentNode.getAttribute("kml:id") || parentNode.getAttribute("id");
  }
  return normalizeId(id || "");
}
function buildStyleMap(node) {
  const styleMap = {};
  for (const style of $(node, "Style")) {
    styleMap[getStyleId(style)] = extractStyle(style);
  }
  for (const map of $(node, "StyleMap")) {
    const id = normalizeId(map.getAttribute("id") || "");
    val1(map, "styleUrl", (styleUrl) => {
      styleUrl = normalizeId(styleUrl);
      if (styleMap[styleUrl]) {
        styleMap[id] = styleMap[styleUrl];
      }
    });
  }
  return styleMap;
}
function buildSchema(node) {
  const schema = {};
  for (const field of $(node, "SimpleField")) {
    schema[field.getAttribute("name") || ""] = typeConverters[field.getAttribute("type") || ""] || typeConverters.string;
  }
  return schema;
}
function* kmlGen(node, options = {
  skipNullGeometry: false
}) {
  const n = node;
  const styleMap = buildStyleMap(n);
  const schema = buildSchema(n);
  for (const placemark of $(n, "Placemark")) {
    const feature = getPlacemark(placemark, styleMap, schema, options);
    if (feature)
      yield feature;
  }
  for (const groundOverlay of $(n, "GroundOverlay")) {
    const feature = getGroundOverlay(groundOverlay, styleMap, schema, options);
    if (feature)
      yield feature;
  }
  for (const networkLink of $(n, "NetworkLink")) {
    const feature = getNetworkLink(networkLink, styleMap, schema, options);
    if (feature)
      yield feature;
  }
}
function kml(node, options = {
  skipNullGeometry: false
}) {
  return {
    type: "FeatureCollection",
    features: Array.from(kmlGen(node, options))
  };
}

// src/adapters/kml-gpx.js
function parseKmlOrGpx(text, format) {
  const trimmed = String(text ?? "").trim();
  if (!trimmed) {
    throw new GeodoctorError("KML_GPX_INVALID", `${format.toUpperCase()} \u6587\u4EF6\u5185\u5BB9\u4E3A\u7A7A\u3002`);
  }
  const parseErrors = [];
  const parser = new import_xmldom.DOMParser({
    onError: (level, msg) => {
      if (level === "error" || level === "fatalError") parseErrors.push(String(msg));
    }
  });
  let doc;
  try {
    doc = parser.parseFromString(trimmed, "text/xml");
  } catch (error) {
    throw new GeodoctorError(
      "KML_GPX_INVALID",
      `${format.toUpperCase()} XML \u89E3\u6790\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`,
      "\u8BF7\u786E\u8BA4\u6587\u4EF6\u662F\u5408\u6CD5\u4E14\u5B8C\u6574\u7684 XML\uFF08.kml / .gpx\uFF09\u3002"
    );
  }
  if (!doc || !doc.documentElement || parseErrors.length > 0) {
    const detail = parseErrors[0] ?? "\u7F3A\u5C11\u6839\u8282\u70B9";
    throw new GeodoctorError(
      "KML_GPX_INVALID",
      `${format.toUpperCase()} XML \u683C\u5F0F\u9519\u8BEF\uFF1A${detail}`,
      "\u8BF7\u786E\u8BA4\u6587\u4EF6\u662F\u5408\u6CD5\u4E14\u5B8C\u6574\u7684 XML\uFF08.kml / .gpx\uFF09\u3002"
    );
  }
  const rootName = String(doc.documentElement.localName || doc.documentElement.nodeName || "").toLowerCase();
  if (format === "kml" && rootName !== "kml") {
    throw new GeodoctorError("KML_GPX_INVALID", `\u671F\u671B KML \u6839\u8282\u70B9 <kml>\uFF0C\u5B9E\u9645\u6536\u5230 <${rootName}>\u3002`);
  }
  if (format === "gpx" && rootName !== "gpx") {
    throw new GeodoctorError("KML_GPX_INVALID", `\u671F\u671B GPX \u6839\u8282\u70B9 <gpx>\uFF0C\u5B9E\u9645\u6536\u5230 <${rootName}>\u3002`);
  }
  const fc = format === "kml" ? kml(doc) : gpx(doc);
  if (!fc || fc.type !== "FeatureCollection" || !Array.isArray(fc.features)) {
    throw new GeodoctorError("KML_GPX_INVALID", `${format.toUpperCase()} \u8F6C\u6362\u4E3A GeoJSON \u5931\u8D25\u3002`);
  }
  return fc;
}

// node_modules/shpjs/lib/index.js
var import_proj42 = __toESM(require_proj4_src(), 1);

// node_modules/but-unzip/index.node.min.mjs
import { inflateRaw as U } from "zlib";
import { promisify as v } from "util";
var p = v(U);
var u = new TextDecoder();
var l = (r) => {
  throw Error("but-unzip~" + r);
};
function* c(r, n = p) {
  let e = r.length - 21, f = e - 65536, m = new DataView(r.buffer, r.byteOffset), a = (i) => m.getUint16(i + e, 1), o = (i) => m.getUint32(i + e, 1), t = (i, s) => r.subarray(e += i, e += s);
  for (; e > f && (e = r.lastIndexOf(80, e - 1)) + 1 && (r[e + 1] - 75 || r[e + 2] - 5 || r[e + 3] - 6); ) ;
  for (e < 0 && l(2), f = a(10), f - a(8) && l(3), e = o(16); f--; ) {
    let i = a(10), s = a(28), w = a(30), b = a(32), y = o(20), g = o(42), x = u.decode(t(46, s)), h = u.decode(t(w, b)), z = e, d;
    e = g, d = t(30 + a(26) + a(28), y), yield { filename: x, comment: h, read: () => i - 8 ? i ? l(1) : d : n(d) }, e = z;
  }
}

// node_modules/shpjs/lib/unzip.js
var regex = /.+\.(shp|dbf|json|prj|cpg)$/i;
var unzip_default = async (buffer) => {
  const files = {};
  const proms = [];
  for (const entry of c(buffer)) {
    if (!regex.test(entry.filename)) {
      continue;
    }
    proms.push(Promise.resolve(entry.read()).then((bytes) => files[entry.filename] = bytes));
  }
  await Promise.all(proms);
  const out = {};
  const decoder = new TextDecoder();
  for (const [key, value] of Object.entries(files)) {
    if (key.slice(-3).toLowerCase() === "shp" || key.slice(-3).toLowerCase() === "dbf") {
      out[key] = new DataView(value.buffer, value.byteOffset, value.byteLength);
    } else {
      out[key] = decoder.decode(value);
    }
  }
  return out;
};

// node_modules/shpjs/lib/combine.js
var URL2 = globalThis.URL;
var combine_default = (base, type) => {
  if (!type) {
    return base;
  }
  const url = new URL2(base);
  url.pathname = `${url.pathname}.${type}`;
  return url.href;
};

// node_modules/shpjs/lib/binaryajax.js
async function binaryAjax(_url, type) {
  const url = combine_default(_url, type);
  const isOptionalTxt = type === "prj" || type === "cpg";
  try {
    const resp = await fetch(url);
    if (resp.status > 399) {
      throw new Error(resp.statusText);
    }
    if (isOptionalTxt) {
      return resp.text();
    }
    const parsed = await resp.arrayBuffer();
    return new DataView(parsed);
  } catch (e) {
    if (isOptionalTxt || type === "dbf") {
      return false;
    }
    throw e;
  }
}

// node_modules/shpjs/lib/parseShp.js
function isClockWise(array) {
  let sum = 0;
  let i = 1;
  const len = array.length;
  let prev, cur;
  const bbox = [array[0][0], array[0][1], array[0][0], array[0][1]];
  while (i < len) {
    prev = cur || array[0];
    cur = array[i];
    sum += (cur[0] - prev[0]) * (cur[1] + prev[1]);
    i++;
    if (cur[0] < bbox[0]) {
      bbox[0] = cur[0];
    }
    if (cur[1] < bbox[1]) {
      bbox[1] = cur[1];
    }
    if (cur[0] > bbox[2]) {
      bbox[2] = cur[0];
    }
    if (cur[1] > bbox[3]) {
      bbox[3] = cur[1];
    }
  }
  return {
    ring: array,
    clockWise: sum > 0,
    bbox,
    children: []
  };
}
function contains(outer, inner) {
  if (outer.bbox[0] > inner.bbox[0]) {
    return false;
  }
  if (outer.bbox[1] > inner.bbox[1]) {
    return false;
  }
  if (outer.bbox[2] < inner.bbox[2]) {
    return false;
  }
  if (outer.bbox[3] < inner.bbox[3]) {
    return false;
  }
  return true;
}
function handleRings(rings, reversed = false) {
  const outers = [];
  const inners = [];
  for (const ring of rings) {
    const proccessed = isClockWise(ring);
    if (proccessed.clockWise !== reversed) {
      outers.push(proccessed);
    } else {
      inners.push(proccessed);
    }
  }
  const orphens = [];
  for (const inner of inners) {
    let candidate;
    for (const outer of outers) {
      if (contains(outer, inner)) {
        if (!candidate) {
          candidate = outer;
        } else {
          if (contains(candidate, outer)) {
            candidate = outer;
          }
        }
      }
    }
    if (candidate) {
      candidate.children.push(inner.ring);
    } else {
      orphens.push(inner);
    }
  }
  if (reversed) {
    return {
      outers,
      orphens
    };
  }
  if (orphens.length && !reversed) {
    const otherPosibility = handleRings(rings, true);
    if (otherPosibility.orphens.length === 0) {
      const out2 = [];
      for (const outer of otherPosibility.outers) {
        out2.push([outer.ring.toReversed()].concat(outer.children.map((item) => item.toReversed())));
      }
      return out2;
    }
  }
  const out = [];
  for (const outer of outers) {
    out.push([outer.ring].concat(outer.children));
  }
  return out;
}
ParseShp.prototype.parsePoint = function(data) {
  return {
    type: "Point",
    coordinates: this.parseCoord(data, 0)
  };
};
ParseShp.prototype.parseZPoint = function(data) {
  const pointXY = this.parsePoint(data);
  pointXY.coordinates.push(data.getFloat64(16, true));
  return pointXY;
};
ParseShp.prototype.parsePointArray = function(data, offset, num) {
  const out = [];
  let done = 0;
  while (done < num) {
    out.push(this.parseCoord(data, offset));
    offset += 16;
    done++;
  }
  return out;
};
ParseShp.prototype.parseZPointArray = function(data, zOffset, num, coordinates) {
  let i = 0;
  while (i < num) {
    coordinates[i].push(data.getFloat64(zOffset, true));
    i++;
    zOffset += 8;
  }
  return coordinates;
};
ParseShp.prototype.parseArrayGroup = function(data, offset, partOffset, num, tot) {
  const out = [];
  let done = 0;
  let curNum;
  let nextNum = 0;
  let pointNumber;
  while (done < num) {
    done++;
    partOffset += 4;
    curNum = nextNum;
    if (done === num) {
      nextNum = tot;
    } else {
      nextNum = data.getInt32(partOffset, true);
    }
    pointNumber = nextNum - curNum;
    if (!pointNumber) {
      continue;
    }
    out.push(this.parsePointArray(data, offset, pointNumber));
    offset += pointNumber << 4;
  }
  return out;
};
ParseShp.prototype.parseZArrayGroup = function(data, zOffset, num, coordinates) {
  let i = 0;
  while (i < num) {
    coordinates[i] = this.parseZPointArray(data, zOffset, coordinates[i].length, coordinates[i]);
    zOffset += coordinates[i].length << 3;
    i++;
  }
  return coordinates;
};
ParseShp.prototype.parseMultiPoint = function(data) {
  const out = {};
  const num = data.getInt32(32, true);
  if (!num) {
    return null;
  }
  const mins = this.parseCoord(data, 0);
  const maxs = this.parseCoord(data, 16);
  out.bbox = [
    mins[0],
    mins[1],
    maxs[0],
    maxs[1]
  ];
  const offset = 36;
  if (num === 1) {
    out.type = "Point";
    out.coordinates = this.parseCoord(data, offset);
  } else {
    out.type = "MultiPoint";
    out.coordinates = this.parsePointArray(data, offset, num);
  }
  return out;
};
ParseShp.prototype.parseZMultiPoint = function(data) {
  const geoJson = this.parseMultiPoint(data);
  if (!geoJson) {
    return null;
  }
  let num;
  if (geoJson.type === "Point") {
    geoJson.coordinates.push(data.getFloat64(72, true));
    return geoJson;
  } else {
    num = geoJson.coordinates.length;
  }
  const zOffset = 52 + (num << 4);
  geoJson.coordinates = this.parseZPointArray(data, zOffset, num, geoJson.coordinates);
  return geoJson;
};
ParseShp.prototype.parsePolyline = function(data) {
  const out = {};
  const numParts = data.getInt32(32, true);
  if (!numParts) {
    return null;
  }
  const mins = this.parseCoord(data, 0);
  const maxs = this.parseCoord(data, 16);
  out.bbox = [
    mins[0],
    mins[1],
    maxs[0],
    maxs[1]
  ];
  const num = data.getInt32(36, true);
  let offset, partOffset;
  if (numParts === 1) {
    out.type = "LineString";
    offset = 44;
    out.coordinates = this.parsePointArray(data, offset, num);
  } else {
    out.type = "MultiLineString";
    offset = 40 + (numParts << 2);
    partOffset = 40;
    out.coordinates = this.parseArrayGroup(data, offset, partOffset, numParts, num);
  }
  return out;
};
ParseShp.prototype.parseZPolyline = function(data) {
  const geoJson = this.parsePolyline(data);
  if (!geoJson) {
    return null;
  }
  const num = geoJson.coordinates.length;
  let zOffset;
  if (geoJson.type === "LineString") {
    zOffset = 60 + (num << 4);
    geoJson.coordinates = this.parseZPointArray(data, zOffset, num, geoJson.coordinates);
    return geoJson;
  } else {
    const totalPoints = geoJson.coordinates.reduce(function(a, v2) {
      return a + v2.length;
    }, 0);
    zOffset = 56 + (totalPoints << 4) + (num << 2);
    geoJson.coordinates = this.parseZArrayGroup(data, zOffset, num, geoJson.coordinates);
    return geoJson;
  }
};
ParseShp.prototype.polyFuncs = function(out) {
  if (!out) {
    return out;
  }
  if (out.type === "LineString") {
    out.type = "Polygon";
    out.coordinates = [out.coordinates];
    return out;
  } else {
    out.coordinates = handleRings(out.coordinates);
    if (out.coordinates.length === 1) {
      out.type = "Polygon";
      out.coordinates = out.coordinates[0];
      return out;
    } else {
      out.type = "MultiPolygon";
      return out;
    }
  }
};
ParseShp.prototype.parsePolygon = function(data) {
  return this.polyFuncs(this.parsePolyline(data));
};
ParseShp.prototype.parseZPolygon = function(data) {
  return this.polyFuncs(this.parseZPolyline(data));
};
var shpFuncObj = {
  1: "parsePoint",
  3: "parsePolyline",
  5: "parsePolygon",
  8: "parseMultiPoint",
  11: "parseZPoint",
  13: "parseZPolyline",
  15: "parseZPolygon",
  18: "parseZMultiPoint"
};
function makeParseCoord(trans) {
  if (trans) {
    return function(data, offset) {
      const args = [data.getFloat64(offset, true), data.getFloat64(offset + 8, true)];
      return trans.inverse(args);
    };
  } else {
    return function(data, offset) {
      return [data.getFloat64(offset, true), data.getFloat64(offset + 8, true)];
    };
  }
}
function ParseShp(buffer, trans) {
  if (!(this instanceof ParseShp)) {
    return new ParseShp(buffer, trans);
  }
  this.buffer = buffer;
  this.headers = this.parseHeader();
  this.shpFuncs(trans);
  this.rows = this.getRows();
}
ParseShp.prototype.shpFuncs = function(tran) {
  let num = this.headers.shpCode;
  if (num > 20) {
    num -= 20;
  }
  if (!(num in shpFuncObj)) {
    throw new Error(`I don't know shp type "${num}"`);
  }
  this.parseFunc = this[shpFuncObj[num]];
  this.parseCoord = makeParseCoord(tran);
};
ParseShp.prototype.getShpCode = function() {
  return this.parseHeader().shpCode;
};
ParseShp.prototype.parseHeader = function() {
  const view = this.buffer;
  return {
    length: view.getInt32(6 << 2) << 1,
    version: view.getInt32(7 << 2, true),
    shpCode: view.getInt32(8 << 2, true),
    bbox: [
      view.getFloat64(9 << 2, true),
      view.getFloat64(11 << 2, true),
      view.getFloat64(13 << 2, true),
      view.getFloat64(15 << 2, true)
    ]
  };
};
ParseShp.prototype.getRows = function() {
  let offset = 100;
  const len = this.buffer.byteLength - 8;
  const out = [];
  let current;
  while (offset <= len) {
    current = this.getRow(offset);
    if (!current) {
      break;
    }
    offset += 8;
    offset += current.len;
    if (current.type) {
      out.push(this.parseFunc(current.data));
    } else {
      out.push(null);
    }
  }
  return out;
};
ParseShp.prototype.getRow = function(offset) {
  const id = this.buffer.getInt32(offset);
  const len = this.buffer.getInt32(offset + 4) << 1;
  if (len === 0) {
    return {
      id,
      len,
      type: 0
    };
  }
  if (offset + len + 8 > this.buffer.byteLength) {
    return;
  }
  return {
    id,
    len,
    data: new DataView(this.buffer.buffer, this.buffer.byteOffset + offset + 12, len - 4),
    type: this.buffer.getInt32(offset + 8, true)
  };
};
function parseShp_default(buffer, trans) {
  return new ParseShp(buffer, trans).rows;
}

// node_modules/parsedbf/decoder.js
var regex2 = /^(?:ANSI\s)?(\d+)$/m;
function createDecoder(encoding, second) {
  if (!encoding) {
    return browserDecoder;
  }
  try {
    new TextDecoder(encoding.trim());
  } catch (e) {
    var match = regex2.exec(encoding);
    if (match && !second) {
      return createDecoder("windows-" + match[1], true);
    } else {
      encoding = void 0;
      return browserDecoder;
    }
  }
  return browserDecoder;
  function browserDecoder(buffer) {
    var decoder = new TextDecoder(encoding ? encoding : void 0);
    var out = decoder.decode(buffer, {
      stream: true
    }) + decoder.decode();
    return out.replace(/\0/g, "").trim();
  }
}

// node_modules/parsedbf/index.js
function dbfHeader(data) {
  var out = {};
  out.lastUpdated = new Date(data.getUint8(1) + 1900, data.getUint8(2), data.getUint8(3));
  out.records = data.getUint32(4, true);
  out.headerLen = data.getUint16(8, true);
  out.recLen = data.getUint16(10, true);
  return out;
}
function dbfRowHeader(data, headerLen, decoder) {
  var out = [];
  var offset = 32;
  while (offset < headerLen) {
    out.push({
      name: decoder(new Uint8Array(data.buffer.slice(data.byteOffset + offset, data.byteOffset + offset + 11))),
      dataType: String.fromCharCode(data.getUint8(offset + 11)),
      len: data.getUint8(offset + 16),
      decimal: data.getUint8(offset + 17)
    });
    if (data.getUint8(offset + 32) === 13) {
      break;
    } else {
      offset += 32;
    }
  }
  return out;
}
function rowFuncs(buffer, offset, len, type, decoder) {
  const data = new Uint8Array(buffer.buffer.slice(buffer.byteOffset + offset, buffer.byteOffset + offset + len));
  var textData = decoder(data);
  switch (type) {
    case "N":
    case "F":
    case "O":
      return parseFloat(textData, 10);
    case "D":
      return new Date(textData.slice(0, 4), parseInt(textData.slice(4, 6), 10) - 1, textData.slice(6, 8));
    case "L":
      return textData.toLowerCase() === "y" || textData.toLowerCase() === "t";
    default:
      return textData;
  }
}
function parseRow(buffer, offset, rowHeaders, decoder) {
  var out = {};
  var i = 0;
  var len = rowHeaders.length;
  var field;
  var header;
  while (i < len) {
    header = rowHeaders[i];
    field = rowFuncs(buffer, offset, header.len, header.dataType, decoder);
    offset += header.len;
    if (typeof field !== "undefined") {
      out[header.name] = field;
    }
    i++;
  }
  return out;
}
function parsedbf_default(buffer, encoding) {
  var decoder = createDecoder(encoding);
  var header = dbfHeader(buffer);
  var rowHeaders = dbfRowHeader(buffer, header.headerLen - 1, decoder);
  var offset = (rowHeaders.length + 1 << 5) + 2;
  var recLen = header.recLen;
  var records = header.records;
  var out = [];
  while (records) {
    out.push(parseRow(buffer, offset, rowHeaders, decoder));
    offset += recLen;
    records--;
  }
  return out;
}

// node_modules/shpjs/lib/index.js
var URL3 = globalThis.URL;
var toUitn8Arr = (b) => {
  if (!b) {
    throw new Error("forgot to pass buffer");
  }
  if (isArrayBuffer(b)) {
    return new Uint8Array(b);
  }
  if (isArrayBuffer(b.buffer)) {
    if (b.BYTES_PER_ELEMENT === 1) {
      return b;
    }
    return new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  }
  throw new Error("invalid buffer like object");
};
var txtDecoder = new TextDecoder();
var toString = (possibleString) => {
  if (!possibleString) {
    return;
  }
  if (typeof possibleString === "string") {
    return possibleString;
  }
  if (isArrayBuffer(possibleString) || ArrayBuffer.isView(possibleString) || isDataView(possibleString)) {
    return txtDecoder.decode(possibleString);
  }
};
var toDataView = (b) => {
  if (!b) {
    throw new Error("forgot to pass buffer");
  }
  if (isDataView(b)) {
    return b;
  }
  if (isArrayBuffer(b)) {
    return new DataView(b);
  }
  if (isArrayBuffer(b.buffer)) {
    return new DataView(b.buffer, b.byteOffset, b.byteLength);
  }
  throw new Error("invalid buffer like object");
};
function isArrayBuffer(subject) {
  return subject instanceof globalThis.ArrayBuffer || Object.prototype.toString.call(subject) === "[object ArrayBuffer]";
}
function isDataView(subject) {
  return subject instanceof globalThis.DataView || Object.prototype.toString.call(subject) === "[object DataView]";
}
var combine = function([shp, dbf]) {
  const out = {};
  out.type = "FeatureCollection";
  out.features = [];
  let i = 0;
  const len = shp.length;
  if (!dbf) {
    dbf = [];
  }
  while (i < len) {
    out.features.push({
      type: "Feature",
      geometry: shp[i],
      properties: dbf[i] || {}
    });
    i++;
  }
  return out;
};
var parseZip2 = async function(buffer, whiteList) {
  let key;
  buffer = toUitn8Arr(buffer);
  const zip = await unzip_default(buffer);
  const names = [];
  whiteList = whiteList || [];
  for (key in zip) {
    if (key.indexOf("__MACOSX") !== -1) {
      continue;
    }
    if (key.slice(-4).toLowerCase() === ".shp") {
      names.push(key.slice(0, -4));
      zip[key.slice(0, -3) + key.slice(-3).toLowerCase()] = zip[key];
    } else if (key.slice(-4).toLowerCase() === ".prj") {
      zip[key.slice(0, -3) + key.slice(-3).toLowerCase()] = (0, import_proj42.default)(zip[key]);
    } else if (key.slice(-5).toLowerCase() === ".json" || whiteList.indexOf(key.split(".").pop()) > -1) {
      names.push(key.slice(0, -3) + key.slice(-3).toLowerCase());
    } else if (key.slice(-4).toLowerCase() === ".dbf" || key.slice(-4).toLowerCase() === ".cpg") {
      zip[key.slice(0, -3) + key.slice(-3).toLowerCase()] = zip[key];
    }
  }
  if (!names.length) {
    throw new Error("no layers founds");
  }
  const geojson = names.map(function(name2) {
    let parsed, dbf;
    const lastDotIdx = name2.lastIndexOf(".");
    if (lastDotIdx > -1 && name2.slice(lastDotIdx).indexOf("json") > -1) {
      parsed = JSON.parse(zip[name2]);
      parsed.fileName = name2.slice(0, lastDotIdx);
    } else if (whiteList.indexOf(name2.slice(lastDotIdx + 1)) > -1) {
      parsed = zip[name2];
      parsed.fileName = name2;
    } else {
      if (zip[name2 + ".dbf"]) {
        dbf = parsedbf_default(zip[name2 + ".dbf"], zip[name2 + ".cpg"]);
      }
      parsed = combine([parseShp_default(zip[name2 + ".shp"], zip[name2 + ".prj"]), dbf]);
      parsed.fileName = name2;
    }
    return parsed;
  });
  if (geojson.length === 1) {
    return geojson[0];
  } else {
    return geojson;
  }
};
async function getZip(base, whiteList) {
  const a = await binaryAjax(base);
  return parseZip2(a, whiteList);
}
var handleShp = async (base) => {
  const args = await Promise.all([
    binaryAjax(base, "shp"),
    binaryAjax(base, "prj")
  ]);
  let prj = false;
  try {
    if (args[1]) {
      prj = (0, import_proj42.default)(args[1]);
    }
  } catch (e) {
    prj = false;
  }
  return parseShp_default(args[0], prj);
};
var handleDbf = async (base) => {
  const [dbf, cpg] = await Promise.all([
    binaryAjax(base, "dbf"),
    binaryAjax(base, "cpg")
  ]);
  if (!dbf) {
    return;
  }
  return parsedbf_default(dbf, cpg);
};
var checkSuffix = (base, suffix) => {
  const url = new URL3(base, globalThis?.document?.location);
  return url.pathname.slice(-4).toLowerCase() === suffix;
};
var fromObject = ({ shp, dbf, cpg, prj }) => {
  const things = [
    _parseShp(shp, prj)
  ];
  if (dbf) {
    things.push(_parseDbf(dbf, cpg));
  }
  return combine(things);
};
var getShapefile = async function(base, whiteList) {
  if (typeof base !== "string") {
    if (isArrayBuffer(base) || ArrayBuffer.isView(base) || isDataView(base)) {
      return parseZip2(base);
    }
    if (base.shp) {
      return fromObject(base);
    }
    throw new TypeError("must be a string, some sort of Buffer, or an object with at least a .shp property");
  }
  if (checkSuffix(base, ".zip")) {
    return getZip(base, whiteList);
  }
  if (checkSuffix(base, ".shp")) {
    base = base.slice(0, -4);
  }
  const results = await Promise.all([
    handleShp(base),
    handleDbf(base)
  ]);
  return combine(results);
};
var _parseShp = function(shp, prj) {
  shp = toDataView(shp);
  prj = toString(prj);
  if (typeof prj === "string") {
    try {
      prj = (0, import_proj42.default)(prj);
    } catch (e) {
      prj = false;
    }
  }
  return parseShp_default(shp, prj);
};
var _parseDbf = function(dbf, cpg) {
  dbf = toDataView(dbf);
  cpg = toString(cpg);
  return parsedbf_default(dbf, cpg);
};
var lib_default = getShapefile;

// src/adapters/shapefile.js
function normalizeShpOutput(result) {
  if (!result) {
    throw new GeodoctorError("SHAPEFILE_INVALID", "Shapefile \u89E3\u6790\u7ED3\u679C\u4E3A\u7A7A\u3002", "\u8BF7\u786E\u8BA4 .zip \u4E2D\u5305\u542B\u6210\u5957\u7684 .shp / .dbf / .shx \u6587\u4EF6\u3002");
  }
  if (Array.isArray(result)) {
    const first = result.find((fc) => fc && fc.type === "FeatureCollection" && Array.isArray(fc.features));
    if (!first) {
      throw new GeodoctorError("SHAPEFILE_INVALID", "Shapefile \u538B\u7F29\u5305\u5185\u672A\u627E\u5230\u6709\u6548\u7684\u77E2\u91CF\u56FE\u5C42\u3002");
    }
    return {
      geo: first,
      layerCount: result.length,
      layerNames: result.map((fc) => fc?.fileName ?? "").filter(Boolean)
    };
  }
  if (result.type === "FeatureCollection" && Array.isArray(result.features)) {
    return { geo: result, layerCount: 1, layerNames: result.fileName ? [result.fileName] : [] };
  }
  throw new GeodoctorError("SHAPEFILE_INVALID", "Shapefile \u89E3\u6790\u7ED3\u679C\u4E0D\u662F\u6709\u6548\u7684 FeatureCollection\u3002");
}
function extractPrjFromZipBuffer(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i -= 1) {
    if (view.getUint32(i, true) === 101010256) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) return null;
  const cdOffset = view.getUint32(eocd + 16, true);
  const totalEntries = view.getUint16(eocd + 10, true);
  let pos = cdOffset;
  const td = new TextDecoder("utf-8");
  for (let i = 0; i < totalEntries && pos + 46 <= bytes.length; i += 1) {
    if (view.getUint32(pos, true) !== 33639248) break;
    const method = view.getUint16(pos + 10, true);
    const compressedSize = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localOffset = view.getUint32(pos + 42, true);
    const name2 = td.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    pos += 46 + nameLen + extraLen + commentLen;
    if (!name2.toLowerCase().endsWith(".prj")) continue;
    if (method !== 0) return null;
    if (localOffset + 30 > bytes.length || view.getUint32(localOffset, true) !== 67324752) return null;
    const lNameLen = view.getUint16(localOffset + 26, true);
    const lExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    if (dataStart + compressedSize > bytes.length) return null;
    return td.decode(bytes.subarray(dataStart, dataStart + compressedSize)).trim();
  }
  return null;
}
async function parseShapefileZip(buffer) {
  const prjText = extractPrjFromZipBuffer(buffer);
  let raw;
  try {
    raw = await lib_default(buffer);
  } catch (error) {
    throw new GeodoctorError(
      "SHAPEFILE_INVALID",
      `Shapefile\uFF08.zip\uFF09\u89E3\u6790\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`,
      "\u8BF7\u786E\u8BA4\u538B\u7F29\u5305\u5185\u5305\u542B\u6210\u5957\u7684 .shp\u3001.dbf \u4E0E .shx \u6587\u4EF6\uFF0C\u4E14\u672A\u52A0\u5BC6\u3002"
    );
  }
  const { geo, layerCount, layerNames } = normalizeShpOutput(raw);
  const prjCrs = prjText ? normalizeCrsName(prjText) : null;
  const declaredCrs = prjText ? {
    crs: prjCrs ? "wgs84" : "wgs84",
    raw: prjText,
    unsupported: null,
    formatDefault: "Shapefile (.prj \u2192 WGS84)"
  } : {
    crs: null,
    raw: null,
    unsupported: null,
    formatDefault: "Shapefile\uFF08\u7F3A\u5C11 .prj\uFF09"
  };
  return { geo, declaredCrs, prjText, layerCount, layerNames };
}

// src/load.js
function cleanInputPath(rawPath) {
  let s = String(rawPath ?? "").replace(/[\u200B-\u200D\uFEFF]/g, "").trim();
  if (s.startsWith('"') && s.endsWith('"') || s.startsWith("'") && s.endsWith("'")) {
    s = s.slice(1, -1).trim();
  }
  return s;
}
function sha256Hex(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}
function detectFormat(filePath, buffer) {
  const ext = extname(filePath).toLowerCase();
  if (ext === ".xls") {
    throw new GeodoctorError("XLS_LEGACY_UNSUPPORTED", "\u6682\u4E0D\u652F\u6301\u65E7\u7248 .xls \u4E8C\u8FDB\u5236\u683C\u5F0F\u3002", "\u8BF7\u5728 Excel/WPS \u4E2D\u300C\u53E6\u5B58\u4E3A .xlsx \u6216 .csv\u300D\u540E\u91CD\u8BD5\u3002");
  }
  if (ext === ".xlsx" || ext === ".xlsm") return "xlsx";
  if (ext === ".zip") return "shapefile";
  if (ext === ".kml") return "kml";
  if (ext === ".gpx") return "gpx";
  if ([".csv", ".tsv", ".txt"].includes(ext)) return "csv";
  if ([".geojson", ".json"].includes(ext)) return "geojson";
  if (buffer.length >= 2 && isZipBuffer(buffer)) return "xlsx";
  const head = Buffer.from(buffer.subarray(0, 1024)).toString("utf8").trimStart();
  if (head.startsWith("{") || head.startsWith("[")) return "geojson";
  if (head.startsWith("<")) {
    if (/<gpx[\s>]/i.test(head)) return "gpx";
    if (/<kml[\s>]/i.test(head)) return "kml";
  }
  return "csv";
}
function resolveColumnOverride(override, headers) {
  const trimmed = String(override).trim();
  if (trimmed === "") return null;
  const byName = headers.findIndex((h) => String(h).trim() === trimmed);
  if (byName >= 0) return byName;
  const norm = normalizeHeader(trimmed);
  const byNorm = headers.findIndex((h) => normalizeHeader(h) === norm);
  if (byNorm >= 0) return byNorm;
  if (/^\d+$/.test(trimmed)) {
    const idx = Number(trimmed);
    if (idx >= 0 && idx < headers.length) return idx;
  }
  return null;
}
function looksNumericCell(cell) {
  const s = String(cell ?? "").trim();
  if (s === "") return false;
  return /^[+-]?(\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s);
}
function resolveOptions(options, headers) {
  const resolved = {};
  if (options.lonColumn !== void 0 && options.lonColumn !== null && options.lonColumn !== "") {
    const idx = resolveColumnOverride(options.lonColumn, headers);
    if (idx === null) {
      throw new GeodoctorError(
        "COLUMN_NOT_FOUND",
        `\u627E\u4E0D\u5230\u7ECF\u5EA6\u5217\u300C${options.lonColumn}\u300D\u3002`,
        `\u53EF\u7528\u5217\uFF1A${headers.map((h, i) => `${i}:${h}`).join("\uFF0C")}`
      );
    }
    resolved.lonIndex = idx;
    resolved.lonSource = "user";
  }
  if (options.latColumn !== void 0 && options.latColumn !== null && options.latColumn !== "") {
    const idx = resolveColumnOverride(options.latColumn, headers);
    if (idx === null) {
      throw new GeodoctorError(
        "COLUMN_NOT_FOUND",
        `\u627E\u4E0D\u5230\u7EAC\u5EA6\u5217\u300C${options.latColumn}\u300D\u3002`,
        `\u53EF\u7528\u5217\uFF1A${headers.map((h, i) => `${i}:${h}`).join("\uFF0C")}`
      );
    }
    resolved.latIndex = idx;
    resolved.latSource = "user";
  }
  return resolved;
}
function sniffCombinedColumn(rows, headers, skipIndices = /* @__PURE__ */ new Set()) {
  const sample = rows.slice(0, 30);
  let best = null;
  for (let colIdx = 0; colIdx < headers.length; colIdx += 1) {
    if (skipIndices.has(colIdx)) continue;
    let nonEmpty = 0;
    let pairCount = 0;
    for (const cells of sample) {
      const raw = String(cells[colIdx] ?? "").trim();
      if (raw === "") continue;
      nonEmpty += 1;
      if (parseCombinedCoord(raw).kind === "pair") pairCount += 1;
    }
    if (nonEmpty === 0) continue;
    const ratio = pairCount / nonEmpty;
    if (ratio >= 0.6 && (!best || pairCount > best.pairCount || pairCount === best.pairCount && ratio > best.ratio)) {
      best = { colIdx, pairCount, ratio };
    }
  }
  return best ? best.colIdx : null;
}
function loadSource(rawFilePath, options = {}) {
  const filePath = cleanInputPath(rawFilePath);
  if (!filePath || typeof filePath !== "string") {
    throw new GeodoctorError("INVALID_INPUT", "\u8BF7\u63D0\u4F9B\u6570\u636E\u6587\u4EF6\u8DEF\u5F84\u3002");
  }
  let stat;
  try {
    stat = statSync(filePath);
  } catch {
    throw new GeodoctorError("FILE_NOT_FOUND", `\u627E\u4E0D\u5230\u6587\u4EF6\uFF1A${filePath}`, "\u8BF7\u68C0\u67E5\u8DEF\u5F84\u662F\u5426\u6B63\u786E\uFF08\u76F8\u5BF9\u8DEF\u5F84\u4EE5\u5F53\u524D\u5DE5\u4F5C\u76EE\u5F55\u4E3A\u51C6\uFF09\u3002");
  }
  if (!stat.isFile()) throw new GeodoctorError("FILE_NOT_FOUND", `\u4E0D\u662F\u6587\u4EF6\uFF1A${filePath}`);
  const buffer = readFileSync(filePath);
  if (buffer.length === 0) throw new GeodoctorError("EMPTY_FILE", `\u6587\u4EF6\u4E3A\u7A7A\uFF1A${filePath}`);
  let explicitFrom = null;
  if (options.from !== void 0 && options.from !== null && String(options.from).trim() !== "") {
    explicitFrom = normalizeCrsName(options.from);
    if (!explicitFrom) {
      throw new GeodoctorError(
        "INVALID_CRS",
        `\u65E0\u6CD5\u8BC6\u522B\u7684\u5750\u6807\u7CFB\uFF1A${options.from}`,
        "\u652F\u6301 wgs84\u3001cgcs2000\u3001gcj02\u3001bd09\u3001epsg3857\uFF0C\u4EE5\u53CA CGCS2000 3\xB0/6\xB0 \u9AD8\u65AF-\u514B\u5415\u683C\uFF08\u5982 EPSG:4527\uFF09\u548C WGS84 UTM\uFF08\u5982 EPSG:32650\uFF09\u3002"
      );
    }
  }
  const format = detectFormat(filePath, buffer);
  if (format === "shapefile") {
    throw new GeodoctorError(
      "ASYNC_REQUIRED",
      "Shapefile\uFF08.zip\uFF09\u9700\u8981\u4F7F\u7528\u5F02\u6B65\u5165\u53E3 loadSourceAsync / analyzeDatasetAsync\u3002",
      "\u5728 DSH \u63D2\u4EF6\u6216 CLI \u4E2D\u4F1A\u81EA\u52A8\u8D70\u5F02\u6B65\u7BA1\u7EBF\u3002"
    );
  }
  const base = {
    inputPath: filePath,
    fileName: basename(filePath),
    format,
    bytes: buffer.length,
    sha256: sha256Hex(buffer),
    explicitFrom
  };
  if (format === "geojson") {
    let obj;
    try {
      obj = JSON.parse(decodeText(buffer, { encoding: options.encoding }).text);
    } catch (error) {
      if (error instanceof GeodoctorError) throw error;
      throw new GeodoctorError("GEOJSON_INVALID", `GeoJSON \u89E3\u6790\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`);
    }
    const geoInfo = summarizeGeoJson(obj);
    const declared = detectGeoJsonCrs(obj);
    return { ...base, kind: "geojson", geo: obj, geoInfo, declaredCrs: declared };
  }
  if (format === "kml" || format === "gpx") {
    const text = decodeText(buffer, { encoding: options.encoding }).text;
    const obj = parseKmlOrGpx(text, format);
    const geoInfo = summarizeGeoJson(obj);
    const declared = { crs: "wgs84", raw: null, unsupported: null, formatDefault: format.toUpperCase() };
    return { ...base, kind: "geojson", geo: obj, geoInfo, declaredCrs: declared };
  }
  if (format === "xlsx") {
    const hasExplicitSheet = options.sheet !== void 0 && options.sheet !== null && String(options.sheet).trim() !== "";
    let xlsx;
    try {
      xlsx = readXlsx(buffer, { sheet: options.sheet });
    } catch (error) {
      if (error && typeof error === "object" && typeof error.code === "string" && error.code.startsWith("XLSX_")) {
        throw new GeodoctorError(error.code, error.message, "\u8BF7\u786E\u8BA4\u6587\u4EF6\u662F\u672A\u52A0\u5BC6\u7684 .xlsx \u5DE5\u4F5C\u7C3F\uFF1B\u65E7\u7248 .xls \u8BF7\u5148\u53E6\u5B58\u4E3A .xlsx \u6216 .csv\u3002");
      }
      throw error;
    }
    const matrix = xlsx.rows.map((row) => row.map((cell) => cell === null || cell === void 0 ? "" : String(cell)));
    try {
      return buildTableDataset(base, matrix, { ...options, encoding: "xlsx", sheetName: xlsx.sheetName, sheetNames: xlsx.sheetNames });
    } catch (error) {
      if (!hasExplicitSheet && error instanceof GeodoctorError && (error.code === "EMPTY_FILE" || error.code === "NO_POINT_COLUMNS") && xlsx.sheetNames.length > 1) {
        const candidates = [];
        const skippedSheets = [xlsx.sheetName];
        for (let idx = 0; idx < xlsx.sheetNames.length; idx += 1) {
          const name2 = xlsx.sheetNames[idx];
          if (name2 === xlsx.sheetName) continue;
          try {
            const alt = readXlsx(buffer, { sheet: name2 });
            const altMatrix = alt.rows.map((row) => row.map((cell) => cell === null || cell === void 0 ? "" : String(cell)));
            const ds = buildTableDataset(base, altMatrix, {
              ...options,
              encoding: "xlsx",
              sheetName: alt.sheetName,
              sheetNames: alt.sheetNames
            });
            candidates.push({ index: idx, name: alt.sheetName, dataset: ds });
          } catch {
            skippedSheets.push(name2);
          }
        }
        if (candidates.length === 1) {
          const picked = candidates[0].dataset;
          picked.sheetAutoSelected = true;
          picked.skippedSheets = skippedSheets;
          picked.columns.notes.push(
            `\u7B2C\u4E00\u4E2A\u5DE5\u4F5C\u8868\u300C${xlsx.sheetName}\u300D\u672A\u8BC6\u522B\u51FA\u5750\u6807\u5217\uFF0C\u5DF2\u81EA\u52A8\u5207\u6362\u5230\u5DE5\u4F5C\u8868\u300C${picked.sheetName}\u300D\u3002`
          );
          return picked;
        }
        if (candidates.length > 1) {
          const summary = candidates.map((c2) => `${c2.index}:${c2.name}\uFF08${c2.dataset.columns.lonName} / ${c2.dataset.columns.latName}\uFF09`).join("\u3001");
          throw new GeodoctorError(
            "MULTI_SHEET_AMBIGUOUS",
            `\u5DE5\u4F5C\u7C3F\u4E2D\u6709\u591A\u4E2A\u5DE5\u4F5C\u8868\u90FD\u5305\u542B\u5750\u6807\u5217\uFF1A${summary}\u3002`,
            `\u8BF7\u901A\u8FC7 sheet \u53C2\u6570\u6307\u5B9A\u8981\u4F53\u68C0\u7684\u5DE5\u4F5C\u8868\uFF08\u5982 sheet: "${candidates[0].name}"\uFF09\u3002`
          );
        }
      }
      if (error instanceof GeodoctorError && (error.code === "EMPTY_FILE" || error.code === "NO_POINT_COLUMNS") && xlsx.sheetNames.length > 1) {
        const list = xlsx.sheetNames.map((name2, i) => `${i}:${name2}`).join("\u3001");
        error.hint = `${error.hint ? `${error.hint} ` : ""}\u8BE5\u5DE5\u4F5C\u7C3F\u5305\u542B\u591A\u4E2A\u5DE5\u4F5C\u8868\uFF08${list}\uFF09\uFF0C\u53EF\u7528 sheet \u53C2\u6570\u6307\u5B9A\u8981\u8BFB\u53D6\u7684\u5DE5\u4F5C\u8868\u3002`;
      }
      throw error;
    }
  }
  const decoded = decodeText(buffer, { encoding: options.encoding });
  const parsed = parseCsv(decoded.text, { delimiter: normalizeDelimiterOption(options.delimiter) });
  return buildTableDataset(base, parsed.rows, { ...options, encoding: decoded.encoding, delimiter: parsed.delimiter, rowLines: parsed.rowLines });
}
async function loadSourceAsync(rawFilePath, options = {}) {
  const filePath = cleanInputPath(rawFilePath);
  if (!filePath || typeof filePath !== "string") {
    throw new GeodoctorError("INVALID_INPUT", "\u8BF7\u63D0\u4F9B\u6570\u636E\u6587\u4EF6\u8DEF\u5F84\u3002");
  }
  let stat;
  try {
    stat = statSync(filePath);
  } catch {
    throw new GeodoctorError("FILE_NOT_FOUND", `\u627E\u4E0D\u5230\u6587\u4EF6\uFF1A${filePath}`, "\u8BF7\u68C0\u67E5\u8DEF\u5F84\u662F\u5426\u6B63\u786E\uFF08\u76F8\u5BF9\u8DEF\u5F84\u4EE5\u5F53\u524D\u5DE5\u4F5C\u76EE\u5F55\u4E3A\u51C6\uFF09\u3002");
  }
  if (!stat.isFile()) throw new GeodoctorError("FILE_NOT_FOUND", `\u4E0D\u662F\u6587\u4EF6\uFF1A${filePath}`);
  const buffer = readFileSync(filePath);
  if (buffer.length === 0) throw new GeodoctorError("EMPTY_FILE", `\u6587\u4EF6\u4E3A\u7A7A\uFF1A${filePath}`);
  const format = detectFormat(filePath, buffer);
  if (format !== "shapefile") {
    return loadSource(filePath, options);
  }
  let explicitFrom = null;
  if (options.from !== void 0 && options.from !== null && String(options.from).trim() !== "") {
    explicitFrom = normalizeCrsName(options.from);
    if (!explicitFrom) {
      throw new GeodoctorError(
        "INVALID_CRS",
        `\u65E0\u6CD5\u8BC6\u522B\u7684\u5750\u6807\u7CFB\uFF1A${options.from}`,
        "\u652F\u6301 wgs84\u3001cgcs2000\u3001gcj02\u3001bd09\u3001epsg3857\uFF0C\u4EE5\u53CA CGCS2000 \u9AD8\u65AF-\u514B\u5415\u683C / WGS84 UTM EPSG \u4EE3\u7801\u3002"
      );
    }
  }
  const { geo, declaredCrs, layerCount } = await parseShapefileZip(buffer);
  const geoInfo = summarizeGeoJson(geo);
  return {
    inputPath: filePath,
    fileName: basename(filePath),
    format: "shapefile",
    bytes: buffer.length,
    sha256: sha256Hex(buffer),
    explicitFrom,
    kind: "geojson",
    geo,
    geoInfo,
    declaredCrs,
    layerCount
  };
}
function normalizeDelimiterOption(value) {
  if (value === void 0 || value === null) return void 0;
  const s = String(value);
  if (s.trim() === "") return void 0;
  if (s.toLowerCase() === "tab" || s === "\\t") return "	";
  return s;
}
function buildTableDataset(base, matrix, options) {
  if (matrix.length === 0) throw new GeodoctorError("EMPTY_FILE", "\u6587\u4EF6\u91CC\u6CA1\u6709\u4EFB\u4F55\u6570\u636E\u884C\u3002");
  const firstRow = matrix[0].map((cell) => String(cell ?? "").trim());
  const firstRowNumeric = firstRow.filter((c2) => c2 !== "").every(looksNumericCell);
  let headerRowNumber = null;
  if (options.headerRow !== void 0 && options.headerRow !== null && options.headerRow !== "") {
    const n = Number(options.headerRow);
    if (!Number.isInteger(n) || n < 1) {
      throw new GeodoctorError("INVALID_HEADER_ROW", `headerRow \u5FC5\u987B\u662F\u4ECE 1 \u5F00\u59CB\u7684\u6574\u6570\uFF0C\u6536\u5230\uFF1A${options.headerRow}`);
    }
    if (n > matrix.length) {
      throw new GeodoctorError("INVALID_HEADER_ROW", `headerRow=${n} \u8D85\u51FA\u4E86\u6587\u4EF6\u884C\u6570\uFF08\u5171 ${matrix.length} \u884C\uFF09\u3002`);
    }
    headerRowNumber = n;
  }
  let headerless;
  let headers;
  let dataRows;
  let dataStartIndex;
  if (headerRowNumber !== null) {
    headerless = false;
    const headerCells = matrix[headerRowNumber - 1].map((cell) => String(cell ?? "").trim());
    dataRows = matrix.slice(headerRowNumber);
    const maxWidth = dataRows.reduce((max, r) => Math.max(max, r.length), headerCells.length);
    headers = Array.from({ length: maxWidth }, (_, i) => headerCells[i] ?? "");
    if (headers.every((h) => h === "")) headers = Array.from({ length: maxWidth }, (_, i) => `\u5217${i + 1}`);
    dataStartIndex = headerRowNumber;
  } else {
    headerless = options.header === false || options.header !== true && firstRowNumeric && firstRow.some((c2) => c2 !== "");
    if (headerless) {
      const maxWidth = matrix.reduce((max, r) => Math.max(max, r.length), 0);
      headers = Array.from({ length: maxWidth }, (_, i) => `\u5217${i + 1}`);
      dataRows = matrix;
      dataStartIndex = 0;
    } else {
      headers = firstRow.length > 0 ? firstRow : ["\u52171"];
      dataRows = matrix.slice(1);
      dataStartIndex = 1;
    }
  }
  const width = headers.length;
  const lineNumbers = Array.isArray(options.rowLines) && options.rowLines.length === matrix.length ? options.rowLines : matrix.map((_, idx) => idx + 1);
  const rows = [];
  const rowNumbers = [];
  dataRows.forEach((r, idx) => {
    const cells = r.slice(0, width).map((cell) => String(cell ?? ""));
    while (cells.length < width) cells.push("");
    if (!cells.some((cell) => cell.trim() !== "")) return;
    rows.push(cells);
    rowNumbers.push(lineNumbers[dataStartIndex + idx] ?? dataStartIndex + idx + 1);
  });
  if (rows.length === 0) throw new GeodoctorError("EMPTY_FILE", "\u6587\u4EF6\u91CC\u53EA\u6709\u8868\u5934\uFF0C\u6CA1\u6709\u4EFB\u4F55\u6570\u636E\u884C\u3002");
  let detected;
  if (headerless) {
    detected = {
      lonIndex: null,
      latIndex: null,
      lonName: null,
      latName: null,
      lonSource: "none",
      latSource: "none",
      crsColumnIndex: null,
      crsColumnName: null,
      labelIndex: null,
      labelName: null,
      combinedIndex: null,
      combinedName: null,
      headerCrs: null,
      notes: []
    };
    if (width === 2) {
      detected.lonIndex = 0;
      detected.latIndex = 1;
      detected.lonSource = "positional";
      detected.latSource = "positional";
      detected.lonName = headers[0];
      detected.latName = headers[1];
      detected.notes.push("\u672A\u68C0\u6D4B\u5230\u8868\u5934\uFF0C\u6309\u524D\u4E24\u5217\u4F9D\u6B21\u4E3A\u7ECF\u5EA6\u3001\u7EAC\u5EA6\u5904\u7406\uFF1B\u5982\u4E0D\u5BF9\u8BF7\u7528 lonColumn / latColumn \u6307\u5B9A\u5217\u5E8F\u53F7\u3002");
    }
  } else {
    detected = detectColumns(headers);
  }
  const overrides = resolveOptions(options, headers);
  let lonIndex = overrides.lonIndex ?? detected.lonIndex;
  let latIndex = overrides.latIndex ?? detected.latIndex;
  let lonSource = overrides.lonSource ?? detected.lonSource;
  let latSource = overrides.latSource ?? detected.latSource;
  let combinedSplit = false;
  let combinedPairs = null;
  let combinedSplitCount = 0;
  let combinedSridHint = null;
  let sniffedByContent = false;
  if ((lonIndex === null || latIndex === null) && overrides.lonIndex === void 0 && overrides.latIndex === void 0) {
    let colIdx = detected.combinedIndex;
    if (colIdx === null) {
      const skip = /* @__PURE__ */ new Set();
      if (detected.crsColumnIndex !== null) skip.add(detected.crsColumnIndex);
      colIdx = sniffCombinedColumn(rows, headers, skip);
      if (colIdx !== null) sniffedByContent = true;
    }
    if (colIdx !== null) {
      const colName = detected.combinedName ?? headers[colIdx];
      const parsedPairs = rows.map((cells) => parseCombinedCoord(cells[colIdx]));
      const hitCount = parsedPairs.filter((p2) => p2.kind === "pair").length;
      if (hitCount > 0) {
        combinedSplit = true;
        combinedSplitCount = hitCount;
        detected.combinedIndex = colIdx;
        detected.combinedName = colName;
        combinedPairs = {
          columnName: colName,
          lonCells: parsedPairs.map((p2) => p2.kind === "pair" ? p2.lonRaw : p2.kind === "empty" ? "" : p2.lonRaw),
          latCells: parsedPairs.map((p2) => p2.kind === "pair" ? p2.latRaw : "")
        };
        lonIndex = colIdx;
        latIndex = colIdx;
        lonSource = "combined";
        latSource = "combined";
        detected.notes.push(
          sniffedByContent ? `\u57FA\u4E8E\u5355\u5143\u683C\u5185\u5BB9\u81EA\u52A8\u8BC6\u522B\u5E76\u62C6\u89E3\u5408\u5E76\u5750\u6807\u5217\u300C${colName}\u300D\uFF08\u6210\u529F\u62C6\u5206 ${hitCount}/${rows.length} \u884C\uFF0C\u539F\u59CB\u5217\u4FDD\u7559\u4E0D\u53D8\uFF09\u3002` : `\u81EA\u52A8\u62C6\u89E3\u5408\u5E76\u5750\u6807\u5217\u300C${colName}\u300D\uFF08\u6210\u529F\u62C6\u5206 ${hitCount}/${rows.length} \u884C\uFF0C\u539F\u59CB\u5217\u4FDD\u7559\u4E0D\u53D8\uFF09\u3002`
        );
        const srids = [...new Set(parsedPairs.map((p2) => p2.srid).filter(Boolean))];
        if (srids.length === 1) {
          const sridCrs = normalizeCrsName(`EPSG:${srids[0]}`);
          if (sridCrs) combinedSridHint = { crs: sridCrs, evidence: `EWKT SRID=${srids[0]}`, source: "ewkt" };
        }
      }
    }
  }
  if (lonIndex === null || latIndex === null) {
    const combined = detected.combinedIndex !== null ? `\u68C0\u6D4B\u5230\u5408\u5E76\u5750\u6807\u5217\u300C${detected.combinedName}\u300D\uFF0C\u4F46\u672A\u80FD\u81EA\u52A8\u62C6\u51FA\u6709\u6548\u5750\u6807\uFF0C\u8BF7\u68C0\u67E5\u683C\u5F0F\u6216\u62C6\u6210\u7ECF\u5EA6\u3001\u7EAC\u5EA6\u4E24\u5217\u3002` : "";
    let twoRowHint = "";
    if (!headerless && dataRows.length > 0) {
      const nextRow = dataRows[0].slice(0, width).map((cell) => String(cell ?? "").trim());
      if (nextRow.some((c2) => c2 !== "")) {
        const nextDetected = detectColumns(nextRow);
        if (nextDetected.lonIndex !== null && nextDetected.latIndex !== null) {
          const nextRowNumber = lineNumbers[dataStartIndex] ?? dataStartIndex + 1;
          twoRowHint = `\u7B2C ${nextRowNumber} \u884C\u770B\u8D77\u6765\u4E5F\u662F\u8868\u5934/\u5355\u4F4D\u884C\uFF08\u68C0\u6D4B\u5230\u300C${nextRow[nextDetected.lonIndex]}\u300D\u300C${nextRow[nextDetected.latIndex]}\u300D\uFF09\u3002\u8BF7\u628A\u591A\u884C\u8868\u5934\u5408\u5E76\u6210\u4E00\u884C\uFF0C\u6216\u7528 headerRow \u6307\u5B9A\u8868\u5934\u6240\u5728\u884C\uFF08\u4F8B\u5982 headerRow: ${dataStartIndex + 1}\uFF09\u3002`;
        }
      }
    }
    throw new GeodoctorError(
      "NO_POINT_COLUMNS",
      `\u6CA1\u80FD\u8BC6\u522B\u51FA\u7ECF\u5EA6\u3001\u7EAC\u5EA6\u5217\u3002${combined}`,
      `\u53EF\u7528\u5217\uFF1A${headers.map((h, i) => `${i}:${h}`).join("\uFF0C")}\u3002\u8BF7\u7528 lonColumn / latColumn \u6307\u5B9A\u5217\u540D\u6216 0 \u8D77\u59CB\u7684\u5217\u5E8F\u53F7\u3002${twoRowHint ? ` ${twoRowHint}` : ""}`
    );
  }
  if (!combinedSplit && lonIndex === latIndex) {
    throw new GeodoctorError("NO_POINT_COLUMNS", "\u7ECF\u5EA6\u5217\u4E0E\u7EAC\u5EA6\u5217\u6307\u5411\u4E86\u540C\u4E00\u5217\uFF0C\u8BF7\u7528 lonColumn / latColumn \u5206\u522B\u6307\u5B9A\u3002");
  }
  let perRowCrs = null;
  const crsUnrecognizedValues = /* @__PURE__ */ new Set();
  if (detected.crsColumnIndex !== null) {
    perRowCrs = rows.map((cells) => {
      const cellValue = String(cells[detected.crsColumnIndex] ?? "").trim();
      if (cellValue === "") return null;
      const crs = normalizeCrsName(cellValue);
      if (!crs) crsUnrecognizedValues.add(cellValue);
      return crs;
    });
  }
  const fileHint = extractCrsHintFromText(base.fileName.replace(/\.[^.]+$/, ""));
  let fromHint = null;
  if (detected.headerCrs && fileHint && detected.headerCrs.crs !== fileHint.crs) {
    detected.notes.push(`\u8868\u5934\u7EBF\u7D22\uFF08${detected.headerCrs.crs}\uFF09\u4E0E\u6587\u4EF6\u540D\u7EBF\u7D22\uFF08${fileHint.crs}\uFF09\u4E0D\u4E00\u81F4\uFF0C\u65E0\u6CD5\u81EA\u52A8\u5224\u65AD\u6765\u6E90\u5750\u6807\u7CFB\uFF0C\u8BF7\u7528 from \u663E\u5F0F\u6307\u5B9A\u3002`);
  } else if (combinedSridHint) {
    fromHint = combinedSridHint;
  } else if (detected.headerCrs) {
    fromHint = { ...detected.headerCrs, source: "header" };
  } else if (fileHint) {
    fromHint = { crs: fileHint.crs, evidence: `\u6587\u4EF6\u540D\u542B\u300C${fileHint.evidence}\u300D`, source: "filename" };
  }
  return {
    ...base,
    kind: "table",
    headers,
    rows,
    rowNumbers,
    headerless,
    encoding: options.encoding ?? null,
    delimiter: options.delimiter ?? null,
    sheetName: options.sheetName ?? null,
    sheetNames: options.sheetNames ?? null,
    sheetAutoSelected: false,
    skippedSheets: null,
    combinedPairs,
    columns: {
      lonIndex,
      latIndex,
      lonName: combinedSplit ? `${detected.combinedName}\uFF08\u7ECF\u5EA6\uFF09` : headers[lonIndex],
      latName: combinedSplit ? `${detected.combinedName}\uFF08\u7EAC\u5EA6\uFF09` : headers[latIndex],
      lonSource,
      latSource,
      crsColumnIndex: detected.crsColumnIndex,
      crsColumnName: detected.crsColumnName,
      labelIndex: detected.labelIndex,
      labelName: detected.labelName,
      combinedIndex: detected.combinedIndex,
      combinedName: detected.combinedName,
      combinedSplit,
      combinedSplitCount,
      headerCrs: detected.headerCrs,
      notes: [...detected.notes]
    },
    perRowCrs,
    crsUnrecognizedValues: [...crsUnrecognizedValues],
    fromHint
  };
}

// src/rules/spatial-outlier.js
function median(sorted) {
  const n = sorted.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
function quantile(sorted, q) {
  const n = sorted.length;
  if (n === 0) return 0;
  const pos = (n - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
function detectSpatialOutliers(validGeoRecords) {
  const candidates = (validGeoRecords ?? []).filter(
    (r) => Number.isFinite(r.lon) && Number.isFinite(r.lat) && !(Array.isArray(r.codes) && r.codes.includes("OUTSIDE_CHINA"))
  );
  if (candidates.length < 6) return [];
  const lons = candidates.map((r) => r.lon).sort((a, b) => a - b);
  const lats = candidates.map((r) => r.lat).sort((a, b) => a - b);
  const medLon = median(lons);
  const medLat = median(lats);
  const items = candidates.map((r) => ({
    record: r,
    dist: haversineMeters(medLon, medLat, r.lon, r.lat)
  }));
  const sortedDist = items.map((x) => x.dist).sort((a, b) => a - b);
  const medDist = median(sortedDist);
  const q75 = quantile(sortedDist, 0.75);
  if (q75 > 5e5) return [];
  const absDev = sortedDist.map((d) => Math.abs(d - medDist)).sort((a, b) => a - b);
  const mad = median(absDev);
  const threshold = Math.max(5e4, medDist + 6 * 1.4826 * Math.max(mad, 1e3), q75 * 3.5);
  const outliers = [];
  for (const item of items) {
    if (item.dist > threshold) {
      outliers.push({
        row: item.record.row,
        label: item.record.label ?? "",
        distanceKm: Math.round(item.dist / 1e3 * 10) / 10,
        thresholdKm: Math.round(threshold / 1e3 * 10) / 10
      });
    }
  }
  return outliers.sort((a, b) => b.distanceKm - a.distanceKm);
}

// src/rules/coordinate-hygiene.js
var CAPITAL_CENTROIDS = Object.freeze([
  ["\u5317\u4EAC", 116.4074, 39.9042],
  ["\u5929\u6D25", 117.2009, 39.0842],
  ["\u77F3\u5BB6\u5E84", 114.5149, 38.0428],
  ["\u592A\u539F", 112.5489, 37.8706],
  ["\u547C\u548C\u6D69\u7279", 111.7492, 40.8426],
  ["\u6C88\u9633", 123.4315, 41.8057],
  ["\u957F\u6625", 125.3235, 43.8171],
  ["\u54C8\u5C14\u6EE8", 126.535, 45.8038],
  ["\u4E0A\u6D77", 121.4737, 31.2304],
  ["\u5357\u4EAC", 118.7969, 32.0603],
  ["\u676D\u5DDE", 120.1551, 30.2741],
  ["\u5408\u80A5", 117.2272, 31.8206],
  ["\u798F\u5DDE", 119.2965, 26.0745],
  ["\u5357\u660C", 115.8582, 28.682],
  ["\u6D4E\u5357", 117.1201, 36.6512],
  ["\u90D1\u5DDE", 113.6253, 34.7466],
  ["\u6B66\u6C49", 114.3054, 30.5931],
  ["\u957F\u6C99", 112.9388, 28.2282],
  ["\u5E7F\u5DDE", 113.2644, 23.1291],
  ["\u5357\u5B81", 108.3665, 22.817],
  ["\u6D77\u53E3", 110.1983, 20.044],
  ["\u91CD\u5E86", 106.5516, 29.563],
  ["\u6210\u90FD", 104.0665, 30.5723],
  ["\u8D35\u9633", 106.6302, 26.647],
  ["\u6606\u660E", 102.8329, 24.8801],
  ["\u62C9\u8428", 91.1172, 29.6469],
  ["\u897F\u5B89", 108.9398, 34.3416],
  ["\u5170\u5DDE", 103.8343, 36.0611],
  ["\u897F\u5B81", 101.7782, 36.6171],
  ["\u94F6\u5DDD", 106.2309, 38.4872],
  ["\u4E4C\u9C81\u6728\u9F50", 87.6168, 43.8256],
  ["\u53F0\u5317", 121.5654, 25.033],
  ["\u9999\u6E2F", 114.1694, 22.3193],
  ["\u6FB3\u95E8", 113.5439, 22.1987]
]);
function checkCoordinateHygiene(validGeoRecords) {
  const equalRows = [];
  const centroidRows = [];
  for (const r of validGeoRecords ?? []) {
    if (!Number.isFinite(r.lon) || !Number.isFinite(r.lat)) continue;
    if (r.lon !== 0 && Math.abs(r.lon - r.lat) < 1e-6) {
      equalRows.push({ row: r.row, value: r.lon });
    }
    for (const [city, cLon, cLat] of CAPITAL_CENTROIDS) {
      const d = haversineMeters(r.lon, r.lat, cLon, cLat);
      if (d < 150) {
        centroidRows.push({ row: r.row, city, distanceMeters: Math.round(d * 10) / 10 });
        break;
      }
    }
  }
  return { equalRows, centroidRows };
}

// src/rules/spatial-science.js
var MAX_EXACT_POINTS = 2e3;
var DEG_TO_RAD = Math.PI / 180;
var EARTH_R = 63710088e-1;
function median2(sorted) {
  const n = sorted.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
function quantile2(sorted, q) {
  const n = sorted.length;
  if (n === 0) return 0;
  const pos = (n - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
function round1(n) {
  return Math.round(n * 10) / 10;
}
function round2(n) {
  return Math.round(n * 100) / 100;
}
function round3(n) {
  return Math.round(n * 1e3) / 1e3;
}
function convexHullAreaMeters2(pointsXY) {
  if (pointsXY.length < 3) return 0;
  const pts = [...pointsXY].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (const p2 of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p2) <= 0) lower.pop();
    lower.push(p2);
  }
  const upper = [];
  for (let i = pts.length - 1; i >= 0; i -= 1) {
    const p2 = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p2) <= 0) upper.pop();
    upper.push(p2);
  }
  const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
  if (hull.length < 3) return 0;
  let twiceArea = 0;
  for (let i = 0; i < hull.length; i += 1) {
    const a = hull[i];
    const b = hull[(i + 1) % hull.length];
    twiceArea += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(twiceArea) / 2;
}
function dedupePoints(points) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const p2 of points) {
    const key = `${p2.lon.toFixed(6)}|${p2.lat.toFixed(6)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ lon: p2.lon, lat: p2.lat });
  }
  return out;
}
function deterministicSample(points, maxCount) {
  if (points.length <= maxCount) return { sampled: points, isSampled: false };
  const step = points.length / maxCount;
  const sampled = [];
  for (let i = 0; i < maxCount; i += 1) {
    sampled.push(points[Math.floor(i * step)]);
  }
  return { sampled, isSampled: true };
}
function recommendProjection(medLon, medLat, lonSpan) {
  const inChinaBox = medLon >= 72 && medLon <= 136 && medLat >= 18 && medLat <= 54;
  const utmZone = Math.max(1, Math.min(60, Math.floor((medLon + 180) / 6) + 1));
  const utmEpsg = `EPSG:${(medLat >= 0 ? 32600 : 32700) + utmZone}`;
  const utmLabel = `WGS84 UTM ${utmZone}${medLat >= 0 ? "N" : "S"}\uFF08${utmEpsg}\uFF09`;
  if (lonSpan <= 3 && inChinaBox) {
    const gk3Zone = Math.max(25, Math.min(45, Math.round(medLon / 3)));
    const gk3Epsg = `EPSG:${4509 + gk3Zone}`;
    return {
      epsg: gk3Epsg,
      name: `CGCS2000 3\xB0\u5E26 CM ${gk3Zone * 3}\xB0E\uFF08\u4E0D\u542B\u5E26\u53F7\uFF09`,
      alternativeEpsg: utmEpsg,
      alternativeName: utmLabel,
      reason: `\u7814\u7A76\u533A\u7ECF\u5EA6\u8DE8\u5EA6\u4EC5 ${round2(lonSpan)}\xB0\uFF08\u2264 3\xB0\uFF09\uFF0C\u5355\u5E26\u9AD8\u65AF-\u514B\u5415\u683C\u6295\u5F71\u53EF\u628A\u957F\u5EA6\u4E0E\u9762\u79EF\u7578\u53D8\u63A7\u5236\u5728\u6781\u4F4E\u6C34\u5E73\u3002`
    };
  }
  if (lonSpan <= 6) {
    return {
      epsg: utmEpsg,
      name: utmLabel,
      alternativeEpsg: inChinaBox ? `EPSG:${4489 + Math.max(13, Math.min(23, Math.floor((medLon + 6) / 6)))}` : null,
      alternativeName: inChinaBox ? "CGCS2000 6\xB0\u5E26\uFF08\u4E0D\u542B\u5E26\u53F7\uFF09" : null,
      reason: `\u7814\u7A76\u533A\u7ECF\u5EA6\u8DE8\u5EA6\u4E3A ${round2(lonSpan)}\xB0\uFF08\u2264 6\xB0\uFF09\uFF0C\u9002\u5408\u91C7\u7528\u5C40\u90E8 UTM \u5E26\u8FDB\u884C\u8DDD\u79BB\u3001\u7F13\u51B2\u533A\u4E0E\u9762\u79EF\u8BA1\u7B97\u3002`
    };
  }
  return {
    epsg: inChinaBox ? "Albers Equal Area (CN)" : "Equal Earth / Albers",
    name: inChinaBox ? "\u7B49\u9762\u79EF\u5706\u9525\u6295\u5F71\uFF08\u5982 Albers\uFF09+ \u692D\u7403\u6D4B\u5730\u8DDD\u79BB\uFF08pyproj.Geod\uFF09" : "\u7B49\u9762\u79EF\u6295\u5F71\uFF08Equal Earth / Albers\uFF09+ \u692D\u7403\u6D4B\u5730\u8DDD\u79BB",
    alternativeEpsg: null,
    alternativeName: null,
    reason: `\u7814\u7A76\u533A\u7ECF\u5EA6\u8DE8\u5EA6\u8FBE ${round1(lonSpan)}\xB0\uFF08> 6\xB0\uFF09\uFF0C\u8DE8\u591A\u6761\u6295\u5F71\u5E26\uFF1B\u9762\u79EF\u7EDF\u8BA1\u8BF7\u7528\u7B49\u9762\u79EF\u6295\u5F71\uFF0C\u8DDD\u79BB\u8BA1\u7B97\u8BF7\u7528\u692D\u7403\u6D4B\u5730\u7EBF\uFF0C\u907F\u514D\u76F4\u63A5\u7528 Web \u58A8\u5361\u6258\u6216\u7ECF\u7EAC\u5EA6\u5EA6\u503C\u3002`
  };
}
function runSpatialScienceAudit(wgs84Points, meta = {}) {
  const valid = (wgs84Points ?? []).filter(
    (p2) => Number.isFinite(p2.lon) && Number.isFinite(p2.lat) && Math.abs(p2.lon) <= 180 && Math.abs(p2.lat) <= 90
  );
  if (valid.length === 0) return null;
  const lons = valid.map((p2) => p2.lon).sort((a, b) => a - b);
  const lats = valid.map((p2) => p2.lat).sort((a, b) => a - b);
  const medLon = median2(lons);
  const medLat = median2(lats);
  const lonSpan = lons[lons.length - 1] - lons[0];
  const latSpan = lats[lats.length - 1] - lats[0];
  const clampedLat = Math.max(-85, Math.min(85, medLat));
  const cosLat = Math.cos(clampedLat * DEG_TO_RAD);
  const secLat = 1 / Math.max(cosLat, 1e-6);
  const lengthDistortionPct = round1((secLat - 1) * 100);
  const areaDistortionPct = round1((secLat * secLat - 1) * 100);
  const recommendedProjection = recommendProjection(medLon, medLat, lonSpan);
  const distortion = {
    centroidLon: round3(medLon),
    centroidLat: round3(medLat),
    lonSpanDeg: round3(lonSpan),
    latSpanDeg: round3(latSpan),
    webMercatorLengthDistortionPct: lengthDistortionPct,
    webMercatorAreaDistortionPct: areaDistortionPct,
    recommendedProjection
  };
  const unique = dedupePoints(valid);
  const duplicateRows = meta.duplicateRows ?? Math.max(0, valid.length - unique.length);
  let pattern = {
    status: "insufficient_points",
    uniquePoints: unique.length,
    sampled: false,
    hullAreaKm2: null,
    observedMeanNnKm: null,
    expectedMeanNnKm: null,
    clarkEvansR: null,
    zScore: null,
    classification: "insufficient_points",
    summary: `\u53BB\u91CD\u540E\u6709\u6548\u6837\u70B9\u4E0D\u8DB3 6 \u4E2A\uFF08\u5F53\u524D ${unique.length} \u4E2A\uFF09\uFF0C\u8DF3\u8FC7 Clark-Evans \u7A7A\u95F4\u683C\u5C40\u68C0\u9A8C\u3002`
  };
  let leakage = {
    riskLevel: duplicateRows > 0 ? "medium" : "unknown",
    recommendedBlockKm: null,
    medianNnKm: null,
    summary: duplicateRows > 0 ? `\u5B58\u5728 ${duplicateRows} \u884C\u91CD\u590D\u5750\u6807\uFF1B\u968F\u673A\u5212\u5206\u8BAD\u7EC3/\u6D4B\u8BD5\u96C6\u6613\u5BFC\u81F4\u6570\u636E\u6CC4\u9732\u3002` : "\u6837\u70B9\u6570\u4E0D\u8DB3\uFF0C\u672A\u8BC4\u4F30\u7A7A\u95F4\u6CC4\u9732\u98CE\u9669\u3002"
  };
  if (unique.length >= 6) {
    const { sampled, isSampled } = deterministicSample(unique, MAX_EXACT_POINTS);
    const m = sampled.length;
    const xy = sampled.map((p2) => [
      (p2.lon - medLon) * DEG_TO_RAD * EARTH_R * cosLat,
      (p2.lat - medLat) * DEG_TO_RAD * EARTH_R
    ]);
    const hullAreaM2 = convexHullAreaMeters2(xy);
    if (hullAreaM2 > 1) {
      const nnDistM = new Array(m);
      for (let i = 0; i < m; i += 1) {
        let best = Infinity;
        for (let j = 0; j < m; j += 1) {
          if (i === j) continue;
          const d = haversineMeters(sampled[i].lon, sampled[i].lat, sampled[j].lon, sampled[j].lat);
          if (d < best) best = d;
        }
        nnDistM[i] = best;
      }
      const sumNn = nnDistM.reduce((acc, v2) => acc + v2, 0);
      const meanObsM = sumNn / m;
      const density = m / hullAreaM2;
      const meanExpM = 1 / (2 * Math.sqrt(density));
      const seM = 0.26136 / Math.sqrt(m * m / hullAreaM2);
      const r = meanObsM / meanExpM;
      const z = seM > 0 ? (meanObsM - meanExpM) / seM : 0;
      let classification = "random";
      let labelText = "\u8FD1\u4F3C\u968F\u673A\u5206\u5E03";
      if (r < 0.75 && z < -1.96) {
        classification = "clustered";
        labelText = "\u663E\u8457\u7A7A\u95F4\u805A\u96C6";
      } else if (r > 1.25 && z > 1.96) {
        classification = "dispersed";
        labelText = "\u503E\u5411\u5747\u5300\u5206\u5E03";
      }
      const hullAreaKm2 = hullAreaM2 / 1e6;
      pattern = {
        status: "ok",
        uniquePoints: unique.length,
        sampledPoints: m,
        sampled: isSampled,
        hullAreaKm2: round2(hullAreaKm2),
        observedMeanNnKm: round2(meanObsM / 1e3),
        expectedMeanNnKm: round2(meanExpM / 1e3),
        clarkEvansR: round3(r),
        zScore: round2(z),
        classification,
        summary: `${labelText}\uFF08Clark-Evans R=${round3(r)}\uFF0Cz=${round2(z)}\uFF0C\u51F8\u5305\u9762\u79EF ${round1(hullAreaKm2)} km\xB2${isSampled ? `\uFF0C\u62BD\u6837 ${m} \u70B9` : ""}\uFF09\u3002`
      };
      const sortedNn = [...nnDistM].sort((a, b) => a - b);
      const medNnM = median2(sortedNn);
      const q90NnM = quantile2(sortedNn, 0.9);
      const charLenM = Math.sqrt(hullAreaM2);
      const ratio = charLenM > 0 ? medNnM / charLenM : 1;
      const rawBlockKm = Math.max(3 * (q90NnM / 1e3), 0.12 * (charLenM / 1e3));
      const recommendedBlockKm = round1(Math.max(1, Math.min(200, rawBlockKm)));
      let riskLevel = "low";
      let summary;
      if (duplicateRows > 0 || r < 0.65 || ratio < 0.03) {
        riskLevel = "high";
        summary = `\u9AD8\u7A7A\u95F4\u6CC4\u9732\u98CE\u9669\uFF1A${duplicateRows > 0 ? `\u542B ${duplicateRows} \u884C\u91CD\u590D\u70B9` : `\u6837\u70B9\u9AD8\u5EA6\u805A\u96C6\uFF08R=${round3(r)}\uFF09`}\uFF0C\u7528\u4E8E GeoAI / \u751F\u6001\u4F4D\u5EFA\u6A21\u65F6\u8BF7\u7981\u7528\u968F\u673A K-Fold\uFF0C\u5EFA\u8BAE\u6539\u7528 Spatial Block CV\uFF08\u63A8\u8350\u5757\u5C3A\u5EA6\u7EA6 ${recommendedBlockKm} km\uFF09\u3002`;
      } else if (r < 0.85 || ratio < 0.08) {
        riskLevel = "medium";
        summary = `\u4E2D\u5EA6\u7A7A\u95F4\u6CC4\u9732\u98CE\u9669\uFF08R=${round3(r)}\uFF0C\u6700\u8FD1\u90BB\u4E2D\u4F4D\u8DDD ${round2(medNnM / 1e3)} km\uFF09\uFF1A\u82E5\u505A\u7A7A\u95F4\u9884\u6D4B\u5EFA\u6A21\uFF0C\u5EFA\u8BAE\u4F7F\u7528\u7A7A\u95F4\u5206\u5757\u4EA4\u53C9\u9A8C\u8BC1\uFF08\u7EA6 ${recommendedBlockKm} km\uFF09\u3002`;
      } else {
        riskLevel = "low";
        summary = `\u4F4E\u7A7A\u95F4\u6CC4\u9732\u98CE\u9669\uFF1A\u6837\u70B9\u76F8\u5BF9\u5747\u5300\uFF08R=${round3(r)}\uFF0C\u6700\u8FD1\u90BB\u4E2D\u4F4D\u8DDD ${round2(medNnM / 1e3)} km\uFF09\u3002`;
      }
      leakage = {
        riskLevel,
        recommendedBlockKm,
        medianNnKm: round2(medNnM / 1e3),
        summary
      };
    }
  }
  return { distortion, pattern, leakage };
}

// src/inspect.js
var TOOL_NAME = "geodoctor";
var TOOL_VERSION = "0.2.1";
var CHINA_BBOX = Object.freeze({ minLon: 73, maxLon: 136, minLat: 3, maxLat: 54 });
function insideChina(lon, lat) {
  return lon >= CHINA_BBOX.minLon && lon <= CHINA_BBOX.maxLon && lat >= CHINA_BBOX.minLat && lat <= CHINA_BBOX.maxLat;
}
var REASON_TEXT = {
  not_finite: "\u4E0D\u662F\u6709\u9650\u6570\u503C",
  not_a_number: "\u4E0D\u662F\u6570\u503C",
  unrecognized_format: "\u65E0\u6CD5\u8BC6\u522B\u4E3A\u5341\u8FDB\u5236\u5EA6\u6216\u5EA6\u5206\u79D2",
  mixed_dms: "\u5EA6\u5206\u79D2\u5199\u6CD5\u6DF7\u7528\uFF08\u5EA6\u5E26\u5C0F\u6570\u53C8\u5E26\u5206/\u79D2\uFF09",
  minutes_out_of_range: "\u5206\u6570\u8D85\u51FA 0\u201359",
  seconds_out_of_range: "\u79D2\u6570\u8D85\u51FA 0\u201359",
  degrees_out_of_range: "\u5EA6\u6570\u8D85\u51FA 180"
};
var SEVERITY_RANK = { error: 0, warning: 1, info: 2 };
function preview(value) {
  const s = String(value ?? "");
  return s.length > 40 ? `${s.slice(0, 37)}...` : s;
}
function round12(n) {
  return Math.round(n * 10) / 10;
}
function displayPoint(record) {
  if (record.sourceCrs && !isGeographic(record.sourceCrs)) {
    const [lon, lat] = toWgs84(record.lon, record.lat, record.sourceCrs);
    return [lon, lat];
  }
  return [record.lon, record.lat];
}
function buildHypotheses(records) {
  const candidates = ["wgs84", "gcj02", "bd09"];
  const geoRecords = records.filter((r) => r.status === "valid" && (!r.sourceCrs || isGeographic(r.sourceCrs)) && Math.abs(r.lon) <= 180 && Math.abs(r.lat) <= 90);
  if (geoRecords.length === 0) return [];
  return candidates.map((candidate) => {
    let sum = 0;
    let max = 0;
    for (const r of geoRecords) {
      const [wLon, wLat] = toWgs84(r.lon, r.lat, candidate);
      const d = haversineMeters(r.lon, r.lat, wLon, wLat);
      sum += d;
      if (d > max) max = d;
    }
    return {
      from: candidate,
      meanShiftMeters: round12(sum / geoRecords.length),
      maxShiftMeters: round12(max),
      note: CRS_SOURCE_NOTES[candidate]
    };
  });
}
function buildQuestion() {
  return "\u8FD9\u6279\u5750\u6807\u6765\u81EA\u54EA\u91CC\uFF1F\u2460 GPS/\u91CE\u5916\u5B9E\u6D4B/\u8BBA\u6587\u539F\u6587 \u2192 WGS84\uFF1B\u2461 \u9AD8\u5FB7/\u817E\u8BAF\u5730\u56FE\u62FE\u53D6 \u2192 GCJ-02\uFF1B\u2462 \u767E\u5EA6\u5730\u56FE\u62FE\u53D6 \u2192 BD-09\uFF1B\u2463 \u4E0D\u786E\u5B9A\u3002";
}
function sortIssues(issues) {
  return issues.map((issue, i) => ({ issue, i })).sort((a, b) => (SEVERITY_RANK[a.issue.severity] ?? 9) - (SEVERITY_RANK[b.issue.severity] ?? 9) || a.i - b.i).map((x) => x.issue);
}
function countIssues(issues) {
  const counts = {};
  for (const issue of issues) counts[issue.code] = (counts[issue.code] ?? 0) + 1;
  return counts;
}
async function analyzeDatasetAsync(filePath, options = {}) {
  const dataset = await loadSourceAsync(filePath, options);
  return dataset.kind === "geojson" ? analyzeGeoJson(dataset, options) : analyzeTable(dataset, options);
}
function analyzeTable(dataset, options) {
  const { headers, rows, rowNumbers, columns } = dataset;
  const issues = [];
  const addIssue = (issue) => {
    issues.push(issue);
    return issue;
  };
  const explicitFrom = dataset.explicitFrom;
  const hintCrs = dataset.fromHint ? dataset.fromHint.crs : null;
  const hasPerRowCrs = Array.isArray(dataset.perRowCrs);
  const records = rows.map((cells, i) => {
    const rawLon = dataset.combinedPairs ? dataset.combinedPairs.lonCells[i] : cells[columns.lonIndex];
    const rawLat = dataset.combinedPairs ? dataset.combinedPairs.latCells[i] : cells[columns.latIndex];
    const pl = parseCoordValue(rawLon);
    const pt = parseCoordValue(rawLat);
    return {
      index: i,
      row: rowNumbers[i],
      cells,
      rawLon,
      rawLat,
      lon: pl.value,
      lat: pt.value,
      lonKind: pl.kind,
      latKind: pt.kind,
      lonReason: pl.reason ?? null,
      latReason: pt.reason ?? null,
      lonAxisHint: pl.axisHint ?? null,
      latAxisHint: pt.axisHint ?? null,
      swapped: false,
      dms: false,
      lowPrecision: false,
      label: columns.labelIndex === null ? "" : String(cells[columns.labelIndex] ?? "").trim(),
      sourceCrs: null,
      status: "pending",
      codes: []
    };
  });
  const addCode = (record, code) => {
    if (!record.codes.includes(code)) record.codes.push(code);
  };
  const rowCandidate = (recordIndex) => {
    if (hasPerRowCrs) {
      const cellCrs = dataset.perRowCrs[recordIndex];
      if (cellCrs) return cellCrs;
    }
    return explicitFrom ?? hintCrs ?? null;
  };
  const numeric = records.filter((r) => r.lon !== null && r.lat !== null && r.lonKind !== "invalid" && r.latKind !== "invalid");
  let swapEvidence = null;
  if (numeric.length >= 2) {
    const lonHasLatHint = numeric.filter((r) => r.lonAxisHint === "lat").length;
    const latHasLonHint = numeric.filter((r) => r.latAxisHint === "lon").length;
    const pairs = numeric.length;
    let declaredOk = 0;
    let swappedOk = 0;
    for (const r of numeric) {
      if (Math.abs(r.lon) <= 180 && Math.abs(r.lat) <= 90) declaredOk += 1;
      if (Math.abs(r.lat) <= 180 && Math.abs(r.lon) <= 90) swappedOk += 1;
    }
    let declaredFits = 0;
    let swappedFits = 0;
    for (const r of numeric) {
      if (insideChina(r.lon, r.lat)) declaredFits += 1;
      if (insideChina(r.lat, r.lon)) swappedFits += 1;
    }
    const highLatitudeRows = numeric.filter((r) => Math.abs(r.lon) < 73 && Math.abs(r.lat) > 54 && Math.abs(r.lat) <= 90).length;
    const looksHighLatitude = highLatitudeRows >= Math.ceil(pairs * 0.6);
    const hintThreshold = Math.max(2, Math.ceil(pairs * 0.6));
    const dominantLonLatHint = lonHasLatHint >= hintThreshold && lonHasLatHint >= latHasLonHint;
    const dominantLatLonHint = latHasLonHint >= hintThreshold && latHasLonHint >= lonHasLatHint;
    const improvesValidity = swappedOk > declaredOk;
    const evidence = [];
    if (dominantLonLatHint) evidence.push(`\u7ECF\u5EA6\u5217\u51FA\u73B0 ${lonHasLatHint}/${pairs} \u4E2A N/S\uFF08\u7EAC\u5EA6\u65B9\u5411\uFF09\u6807\u8BB0`);
    if (dominantLatLonHint) evidence.push(`\u7EAC\u5EA6\u5217\u51FA\u73B0 ${latHasLonHint}/${pairs} \u4E2A E/W\uFF08\u7ECF\u5EA6\u65B9\u5411\uFF09\u6807\u8BB0`);
    if (improvesValidity) {
      if (swappedOk >= Math.ceil(pairs * 0.8) && declaredOk <= pairs * 0.2) {
        evidence.push(`\u82E5\u4EA4\u6362\u7ECF/\u7EAC\u5217\uFF1A${swappedOk}/${pairs} \u4E2A\u6570\u503C\u7EC4\u5408\u6CD5\uFF0C\u4EA4\u6362\u524D\u4EC5 ${declaredOk}/${pairs} \u4E2A\u5408\u6CD5`);
      }
      if (!looksHighLatitude && swappedFits >= Math.ceil(pairs * 0.8) && declaredFits <= pairs * 0.2) {
        evidence.push(`\u6309\u4E2D\u56FD\u5927\u81F4\u8303\u56F4\u4F30\u7B97\uFF1A\u4EA4\u6362\u524D ${declaredFits}/${pairs} \u4E2A\u70B9\u5728\u8303\u56F4\u5185\uFF0C\u4EA4\u6362\u540E ${swappedFits}/${pairs} \u4E2A`);
      }
    }
    if (evidence.length > 0) swapEvidence = evidence;
  }
  if (swapEvidence) {
    for (const r of records) {
      const lon = r.lon;
      const lat = r.lat;
      const lonKind = r.lonKind;
      const latKind = r.latKind;
      const lonReason = r.lonReason;
      const latReason = r.latReason;
      const lonAxisHint = r.lonAxisHint;
      const latAxisHint = r.latAxisHint;
      const rawLon = r.rawLon;
      const rawLat = r.rawLat;
      r.lon = lat;
      r.lat = lon;
      r.lonKind = latKind;
      r.latKind = lonKind;
      r.lonReason = latReason;
      r.latReason = lonReason;
      r.lonAxisHint = latAxisHint;
      r.latAxisHint = lonAxisHint;
      r.rawLon = rawLat;
      r.rawLat = rawLon;
      if (r.lon !== null || r.lat !== null) {
        r.swapped = true;
        addCode(r, "SWAPPED_LON_LAT");
      }
    }
    addIssue({
      code: "SWAPPED_LON_LAT",
      severity: "warning",
      message: `\u68C0\u6D4B\u5230\u7ECF\u5EA6/\u7EAC\u5EA6\u5217\u53CD\u5E8F\uFF0C\u5DF2\u81EA\u52A8\u4EA4\u6362\u3002\u8BC1\u636E\uFF1A${swapEvidence.join("\uFF1B")}\u3002`,
      evidence: swapEvidence.join("\uFF1B")
    });
  }
  for (const r of records) {
    r.dms = r.lonKind === "dms" || r.latKind === "dms";
  }
  const finite = records.filter((r) => r.lon !== null && r.lat !== null && r.lonKind !== "invalid" && r.latKind !== "invalid");
  const nonProjectedFinite = finite.filter((r) => {
    const c2 = rowCandidate(r.index);
    return c2 === null || isGeographic(c2);
  });
  const bigWithoutProjectedCrs = nonProjectedFinite.filter((r) => Math.abs(r.lon) > 180 || Math.abs(r.lat) > 180);
  const tableProjected = nonProjectedFinite.length > 0 && bigWithoutProjectedCrs.length / nonProjectedFinite.length >= 0.6;
  let blocking = false;
  let projectedHint = null;
  let projectedNeedsConfirm = false;
  let projectedQuestion = null;
  if (tableProjected) {
    projectedHint = detectProjectedCrsHint(bigWithoutProjectedCrs);
    const sample = bigWithoutProjectedCrs[0];
    let maxAbsLon = 0;
    let maxAbsLat = 0;
    for (const r of finite) {
      const absLon = Math.abs(r.lon);
      const absLat = Math.abs(r.lat);
      if (absLon > maxAbsLon) maxAbsLon = absLon;
      if (absLat > maxAbsLat) maxAbsLat = absLat;
    }
    if (projectedHint.kind === "gk_zone" && projectedHint.suggestedCrs) {
      const convertedSample = [];
      for (const r of bigWithoutProjectedCrs.slice(0, 50)) {
        if (!isValidProjectedRange(r.lon, r.lat, projectedHint.suggestedCrs)) continue;
        const [lon, lat] = toWgs84(r.lon, r.lat, projectedHint.suggestedCrs);
        if (Number.isFinite(lon) && Number.isFinite(lat) && Math.abs(lon) <= 180 && Math.abs(lat) <= 90) {
          convertedSample.push([lon, lat]);
        }
      }
      if (convertedSample.length > 0) {
        const cLon = convertedSample.reduce((s, p2) => s + p2[0], 0) / convertedSample.length;
        const cLat = convertedSample.reduce((s, p2) => s + p2[1], 0) / convertedSample.length;
        projectedHint = {
          ...projectedHint,
          centroidLon: Math.round(cLon * 1e3) / 1e3,
          centroidLat: Math.round(cLat * 1e3) / 1e3
        };
        projectedNeedsConfirm = true;
        projectedQuestion = `\u68C0\u6D4B\u5230\u7C73\u7EA7\u5E73\u9762\u5750\u6807\uFF08\u4E1C\u5750\u6807\u542B ${projectedHint.zone} \u5E26\u53F7\uFF09\uFF0C\u7B26\u5408 ${projectedHint.label}\uFF0C\u53CD\u7B97\u6837\u70B9\u5927\u81F4\u843D\u5728 ${projectedHint.centroidLon}\xB0E, ${projectedHint.centroidLat}\xB0N \u9644\u8FD1\u3002\u4F4D\u7F6E\u5BF9\u5F97\u4E0A\u5417\uFF1F\u786E\u8BA4\u6211\u5C31\u6309 from="${projectedHint.suggestedCrs}" \u8F6C\u6362\u4E3A WGS84\u3002`;
        addIssue({
          code: "PROJECTED_COORDS_DETECTED",
          severity: "warning",
          message: projectedQuestion,
          evidence: `\u7ECF\u5EA6\u5217\u6700\u5927\u7EDD\u5BF9\u503C ${round12(maxAbsLon)}\uFF0C\u7EAC\u5EA6\u5217\u6700\u5927\u7EDD\u5BF9\u503C ${round12(maxAbsLat)}`
        });
      }
    }
    if (!projectedNeedsConfirm) {
      blocking = true;
      addIssue({
        code: "PROJECTED_COORDS",
        severity: "error",
        message: `\u6570\u503C\u91CF\u7EA7\u50CF\u662F\u6295\u5F71\u5750\u6807\uFF08\u5355\u4F4D\uFF1A\u7C73\uFF0C\u4F8B\u5982\u7B2C ${sample.row} \u884C\uFF1A${preview(sample.lon)}, ${preview(sample.lat)}\uFF09\uFF0C\u4E0D\u662F\u7ECF\u7EAC\u5EA6\u3002${projectedHint.detail}`,
        evidence: `\u7ECF\u5EA6\u5217\u6700\u5927\u7EDD\u5BF9\u503C ${round12(maxAbsLon)}\uFF0C\u7EAC\u5EA6\u5217\u6700\u5927\u7EDD\u5BF9\u503C ${round12(maxAbsLat)}`
      });
    }
  }
  for (const r of records) {
    const badLon = r.lon === null || r.lonKind === "invalid";
    const badLat = r.lat === null || r.latKind === "invalid";
    if (badLon || badLat) {
      const parts = [];
      if (r.lonKind === "empty") parts.push("\u7ECF\u5EA6\u4E3A\u7A7A");
      if (r.lonKind === "invalid") parts.push(`\u7ECF\u5EA6\u300C${preview(r.rawLon)}\u300D\u65E0\u6CD5\u89E3\u6790\uFF08${REASON_TEXT[r.lonReason] ?? r.lonReason}\uFF09`);
      if (r.latKind === "empty") parts.push("\u7EAC\u5EA6\u4E3A\u7A7A");
      if (r.latKind === "invalid") parts.push(`\u7EAC\u5EA6\u300C${preview(r.rawLat)}\u300D\u65E0\u6CD5\u89E3\u6790\uFF08${REASON_TEXT[r.latReason] ?? r.latReason}\uFF09`);
      const code = r.lonKind === "invalid" || r.latKind === "invalid" ? "UNPARSEABLE_COORD" : "MISSING_COORD";
      r.status = "error";
      addCode(r, code);
      addIssue({ code, severity: "error", row: r.row, message: parts.join("\uFF1B"), evidence: `\u7ECF\u5EA6=${preview(r.rawLon)}\uFF5C\u7EAC\u5EA6=${preview(r.rawLat)}` });
      continue;
    }
    const candidate = rowCandidate(r.index);
    if (candidate === "epsg3857") {
      if (!isWebMercatorRange(r.lon, r.lat)) {
        r.status = "error";
        addCode(r, "OUT_OF_RANGE");
        addIssue({ code: "OUT_OF_RANGE", severity: "error", row: r.row, message: `\u6295\u5F71\u5750\u6807\u8D85\u51FA EPSG:3857 \u7684\u6709\u6548\u8303\u56F4\uFF1A${preview(r.lon)}, ${preview(r.lat)}` });
      } else {
        r.status = "valid";
      }
      continue;
    }
    if (candidate && isProjectedCrsId(candidate)) {
      if (!isValidProjectedRange(r.lon, r.lat, candidate)) {
        r.status = "error";
        addCode(r, "OUT_OF_RANGE");
        addIssue({ code: "OUT_OF_RANGE", severity: "error", row: r.row, message: `\u6295\u5F71\u5750\u6807\u8D85\u51FA ${getCrsLabel(candidate)} \u7684\u6709\u6548\u8303\u56F4\uFF1A${preview(r.lon)}, ${preview(r.lat)}` });
      } else {
        r.status = "valid";
      }
      continue;
    }
    if (projectedNeedsConfirm && projectedHint?.suggestedCrs && isValidProjectedRange(r.lon, r.lat, projectedHint.suggestedCrs)) {
      r.status = "valid";
      continue;
    }
    if (tableProjected && (Math.abs(r.lon) > 180 || Math.abs(r.lat) > 180)) {
      r.status = "error";
      addCode(r, "PROJECTED_COORDS");
      continue;
    }
    if (Math.abs(r.lon) > 180 || Math.abs(r.lat) > 90) {
      r.status = "error";
      addCode(r, "OUT_OF_RANGE");
      addIssue({ code: "OUT_OF_RANGE", severity: "error", row: r.row, message: `\u5750\u6807\u8D85\u51FA\u7ECF\u7EAC\u5EA6\u8303\u56F4\uFF1A\u7ECF\u5EA6 ${preview(r.lon)}\uFF0C\u7EAC\u5EA6 ${preview(r.lat)}\uFF08\u7ECF\u5EA6\u5E94\u5728 \xB1180\u3001\u7EAC\u5EA6\u5E94\u5728 \xB190 \u4EE5\u5185\uFF09\u3002`, evidence: `\u7ECF\u5EA6=${preview(r.rawLon)}\uFF5C\u7EAC\u5EA6=${preview(r.rawLat)}` });
      continue;
    }
    if (r.lon === 0 && r.lat === 0) {
      r.status = "error";
      addCode(r, "ZERO_COORD");
      addIssue({ code: "ZERO_COORD", severity: "error", row: r.row, message: "\u5750\u6807\u4E3A (0, 0)\uFF0C\u901A\u5E38\u662F\u7F3A\u5931\u503C\u7684\u5360\u4F4D\uFF0C\u4E0D\u80FD\u4F5C\u4E3A\u6709\u6548\u6837\u70B9\u3002" });
      continue;
    }
    r.status = "valid";
    if (!r.dms) {
      const pLon = decimalPlacesOf(r.rawLon);
      const pLat = decimalPlacesOf(r.rawLat);
      const minPlaces = Math.min(pLon ?? 99, pLat ?? 99);
      if (minPlaces < 4) {
        r.lowPrecision = true;
        addCode(r, "LOW_PRECISION");
      }
    }
  }
  const validRecords = records.filter((r) => r.status === "valid");
  if (columns.combinedSplit) {
    addIssue({
      code: "COMBINED_COORD_SPLIT",
      severity: "info",
      message: `\u5DF2\u81EA\u52A8\u62C6\u89E3\u5408\u5E76\u5750\u6807\u5217\u300C${columns.combinedName}\u300D\uFF08\u6210\u529F\u62C6\u5206 ${columns.combinedSplitCount}/${records.length} \u884C\uFF09\uFF0C\u539F\u59CB\u5217\u4FDD\u7559\u4E0D\u53D8\u3002`
    });
  }
  if (dataset.sheetAutoSelected) {
    addIssue({
      code: "SHEET_AUTO_SELECTED",
      severity: "info",
      message: `\u7B2C\u4E00\u4E2A\u5DE5\u4F5C\u8868\u672A\u5305\u542B\u5750\u6807\u5217\uFF0C\u5DF2\u81EA\u52A8\u5207\u6362\u5230\u5DE5\u4F5C\u8868\u300C${dataset.sheetName}\u300D${dataset.skippedSheets?.length ? `\uFF08\u8DF3\u8FC7\uFF1A${dataset.skippedSheets.join("\u3001")}\uFF09` : ""}\u3002`
    });
  }
  const dmsRows = validRecords.filter((r) => r.dms);
  if (dmsRows.length > 0) {
    for (const r of dmsRows) addCode(r, "DMS_NORMALIZED");
    const examples = dmsRows.slice(0, 3).map((r) => `\u7B2C ${r.row} \u884C ${preview(r.rawLon)} / ${preview(r.rawLat)} \u2192 ${r.lon.toFixed(6)}, ${r.lat.toFixed(6)}`);
    addIssue({
      code: "DMS_NORMALIZED",
      severity: "info",
      message: `${dmsRows.length} \u884C\u7684\u5EA6\u5206\u79D2\u5750\u6807\u5DF2\u5F52\u4E00\u5316\u4E3A\u5341\u8FDB\u5236\u5EA6\u3002\u793A\u4F8B\uFF1A${examples.join("\uFF1B")}`,
      rows: dmsRows.slice(0, 30).map((r) => r.row)
    });
  }
  const lowPrecisionRows = validRecords.filter((r) => r.lowPrecision);
  if (lowPrecisionRows.length > 0) {
    addIssue({
      code: "LOW_PRECISION",
      severity: "warning",
      message: `${lowPrecisionRows.length} \u884C\u5750\u6807\u5C0F\u6570\u4F4D\u4E0D\u8DB3 4 \u4F4D\uFF08\u91CF\u5316\u8BEF\u5DEE\u7EA6 \u2265 100 \u7C73\uFF09\uFF0C\u5EFA\u8BAE\u81F3\u5C11\u4FDD\u7559 6 \u4F4D\u5C0F\u6570\uFF08\u7EA6 0.1 \u7C73\uFF09\u3002`,
      rows: lowPrecisionRows.slice(0, 30).map((r) => r.row)
    });
  }
  const seen = /* @__PURE__ */ new Map();
  for (const r of validRecords) {
    const key = `${r.lon.toFixed(6)}|${r.lat.toFixed(6)}`;
    if (!seen.has(key)) seen.set(key, []);
    seen.get(key).push(r);
  }
  const duplicateGroups = [...seen.values()].filter((g) => g.length > 1);
  const duplicateRows = [];
  for (const group of duplicateGroups) {
    for (const r of group) {
      addCode(r, "DUP_POINT");
      duplicateRows.push(r.row);
    }
  }
  if (duplicateGroups.length > 0) {
    const examples = duplicateGroups.slice(0, 5).map((g) => `\u7B2C ${g.map((r) => r.row).join("\u3001")} \u884C`);
    addIssue({
      code: "DUP_POINT",
      severity: "warning",
      message: `\u53D1\u73B0 ${duplicateGroups.length} \u7EC4\u91CD\u590D\u5750\u6807\uFF08\u5171 ${duplicateRows.length} \u884C\uFF09\uFF1A${examples.join("\uFF1B")}${duplicateGroups.length > 5 ? " \u7B49" : ""}\u3002\u8BF7\u786E\u8BA4\u662F\u5426\u91CD\u590D\u91C7\u6837\u6216\u91CD\u590D\u5F55\u5165\u3002`,
      rows: duplicateRows.slice(0, 30)
    });
  }
  for (const r of validRecords) r.sourceCrs = rowCandidate(r.index);
  const validHasPerRowCrs = validRecords.some((r) => hasPerRowCrs && dataset.perRowCrs[r.index] != null);
  let resolution;
  if (validHasPerRowCrs) resolution = "per-row";
  else if (explicitFrom) resolution = "explicit";
  else if (hintCrs) resolution = "hint";
  else resolution = "unknown";
  if (dataset.crsUnrecognizedValues.length > 0) {
    addIssue({
      code: "CRS_VALUE_UNRECOGNIZED",
      severity: "warning",
      message: `\u5750\u6807\u7CFB\u5217\u4E2D\u6709\u65E0\u6CD5\u8BC6\u522B\u7684\u53D6\u503C\uFF1A${dataset.crsUnrecognizedValues.map((v2) => `\u300C${preview(v2)}\u300D`).join("\u3001")}\uFF1B\u76F8\u5173\u884C\u5C06\u4F7F\u7528\u9ED8\u8BA4\u5750\u6807\u7CFB\u6216\u9700\u8981\u4F60\u786E\u8BA4\u3002`
    });
  }
  if (explicitFrom && validHasPerRowCrs) {
    const conflictRows = validRecords.filter((r) => dataset.perRowCrs[r.index] != null && dataset.perRowCrs[r.index] !== explicitFrom);
    if (conflictRows.length > 0) {
      const conflictCrss = [...new Set(conflictRows.map((r) => dataset.perRowCrs[r.index]))];
      addIssue({
        code: "CRS_OVERRIDE",
        severity: "warning",
        rows: conflictRows.slice(0, 30).map((r) => r.row),
        message: `\u4F20\u5165\u4E86 from=${explicitFrom}\uFF0C\u4F46\u5750\u6807\u7CFB\u5217\u4E2D\u6709 ${conflictRows.length} \u884C\u6807\u6CE8\u4E3A\u5176\u4ED6\u5750\u6807\u7CFB\uFF08${conflictCrss.join("\u3001")}\uFF09\uFF1B\u672C\u5DE5\u5177\u4EE5\u9010\u884C\u300C\u5750\u6807\u7CFB\u300D\u5217\u4E3A\u51C6\u3002\u82E5\u9700\u5F3A\u5236\u6574\u8868\u6309 from \u5904\u7406\uFF0C\u8BF7\u5220\u9664\u5750\u6807\u7CFB\u5217\u540E\u91CD\u8BD5\u3002`
      });
    }
  }
  if (resolution === "hint" && dataset.fromHint) {
    addIssue({
      code: "CRS_INFERRED",
      severity: "info",
      message: `\u6765\u6E90\u5750\u6807\u7CFB\u6839\u636E${dataset.fromHint.evidence}\u63A8\u65AD\u4E3A ${getCrsLabel(hintCrs)}\uFF0C\u8BF7\u5411\u7528\u6237\u8BF4\u660E\u8BE5\u5047\u8BBE\u3002`,
      evidence: dataset.fromHint.evidence
    });
  }
  const missingCrs = validRecords.filter((r) => r.sourceCrs === null);
  let hypotheses = [];
  let questionForUser = null;
  if (projectedNeedsConfirm) {
    questionForUser = projectedQuestion;
  } else if (missingCrs.length > 0) {
    addIssue({
      code: "CRS_UNKNOWN",
      severity: "warning",
      message: `${missingCrs.length} \u4E2A\u6709\u6548\u6837\u70B9\u672A\u6807\u660E\u5750\u6807\u7CFB\u3002\u8BF7\u5411\u7528\u6237\u786E\u8BA4\u6570\u636E\u6765\u6E90\uFF1B\u5728\u786E\u8BA4\u524D\u4E0D\u8981\u5047\u5B9A WGS84 \u76F4\u63A5\u8F6C\u6362\u3002`
    });
    hypotheses = buildHypotheses(missingCrs);
    questionForUser = buildQuestion();
  }
  const geoValid = projectedNeedsConfirm ? [] : validRecords.filter((r) => !r.sourceCrs || isGeographic(r.sourceCrs));
  const inChina = geoValid.filter((r) => insideChina(r.lon, r.lat));
  const outside = geoValid.filter((r) => !insideChina(r.lon, r.lat));
  const regionMode = options.region ?? "auto";
  let regionChina = false;
  if (regionMode === "china") regionChina = geoValid.length > 0;
  else if (regionMode === "auto") regionChina = geoValid.length > 0 && inChina.length / geoValid.length >= 0.7;
  if (regionChina && outside.length > 0) {
    for (const r of outside) addCode(r, "OUTSIDE_CHINA");
    const allOutside = outside.length === geoValid.length;
    addIssue({
      code: "OUTSIDE_CHINA",
      severity: "warning",
      message: allOutside ? `\u5168\u90E8 ${outside.length} \u4E2A\u70B9\u90FD\u843D\u5728\u4E2D\u56FD\u5927\u81F4\u8303\u56F4\uFF08\u7ECF\u5EA6 73\u2013136\xB0E\uFF0C\u7EAC\u5EA6 3\u201354\xB0N\uFF09\u4E4B\u5916\uFF1B\u82E5\u7814\u7A76\u533A\u4E0D\u5728\u4E2D\u56FD\u8BF7\u5FFD\u7565\uFF0C\u5426\u5219\u8BF7\u68C0\u67E5\u7B26\u53F7\u3001\u5F55\u5165\u6216\u5750\u6807\u7CFB\u3002` : `${outside.length} \u4E2A\u70B9\u843D\u5728\u4E2D\u56FD\u5927\u81F4\u8303\u56F4\uFF08\u7ECF\u5EA6 73\u2013136\xB0E\uFF0C\u7EAC\u5EA6 3\u201354\xB0N\uFF09\u4E4B\u5916\uFF08\u5982\u7B2C ${outside.slice(0, 5).map((r) => r.row).join("\u3001")} \u884C\uFF09\uFF1B\u53EF\u80FD\u662F\u5F55\u5165/\u7B26\u53F7\u9519\u8BEF\uFF0C\u4E5F\u6709\u53EF\u80FD\u786E\u5B9E\u662F\u5883\u5916\u6837\u70B9\u3002`,
      rows: outside.slice(0, 30).map((r) => r.row)
    });
  }
  const hygiene = checkCoordinateHygiene(geoValid);
  if (hygiene.equalRows.length > 0) {
    const eqRowSet = new Set(hygiene.equalRows.map((x) => x.row));
    for (const r of geoValid) if (eqRowSet.has(r.row)) addCode(r, "EQUAL_LON_LAT");
    addIssue({
      code: "EQUAL_LON_LAT",
      severity: "warning",
      rows: hygiene.equalRows.slice(0, 30).map((x) => x.row),
      message: `\u53D1\u73B0 ${hygiene.equalRows.length} \u884C\u7ECF\u5EA6\u4E0E\u7EAC\u5EA6\u6570\u503C\u76F8\u7B49\uFF08\u5982\u7B2C ${hygiene.equalRows.slice(0, 3).map((x) => x.row).join("\u3001")} \u884C\uFF09\uFF0C\u5E38\u89C1\u4E8E\u62D6\u62FD\u586B\u5145\u9519\u5217\uFF08\u53C2\u8003 CoordinateCleaner cc_equ\uFF09\u3002`
    });
  }
  if (hygiene.centroidRows.length > 0) {
    const cenRowSet = new Set(hygiene.centroidRows.map((x) => x.row));
    for (const r of geoValid) if (cenRowSet.has(r.row)) addCode(r, "CENTROID_PLACEHOLDER");
    const ex = hygiene.centroidRows.slice(0, 3).map((x) => `\u7B2C ${x.row} \u884C\u2248${x.city}\u4E2D\u5FC3\uFF08${x.distanceMeters} m\uFF09`).join("\uFF1B");
    addIssue({
      code: "CENTROID_PLACEHOLDER",
      severity: "warning",
      rows: hygiene.centroidRows.slice(0, 30).map((x) => x.row),
      message: `\u53D1\u73B0 ${hygiene.centroidRows.length} \u884C\u7591\u4F3C\u7701\u4F1A/\u76F4\u8F96\u5E02\u4E2D\u5FC3\u8D28\u5FC3\u5360\u4F4D\uFF08${ex}\uFF09\uFF1B\u82E5\u4E3A\u5730\u540D\u5730\u7406\u7F16\u7801\u8865\u503C\u8BF7\u6838\u5B9E\uFF08\u53C2\u8003 CoordinateCleaner cc_cen\uFF09\u3002`
    });
  }
  const spatialOutliers = detectSpatialOutliers(geoValid);
  if (spatialOutliers.length > 0) {
    const outlierRowSet = new Set(spatialOutliers.map((o) => o.row));
    for (const r of geoValid) {
      if (outlierRowSet.has(r.row)) addCode(r, "SPATIAL_OUTLIER");
    }
    const examples = spatialOutliers.slice(0, 5).map((o) => `\u7B2C ${o.row} \u884C${o.label ? `\uFF08${o.label}\uFF09` : ""} \u8DDD\u4E2D\u4F4D\u4E2D\u5FC3 ${o.distanceKm} km`);
    addIssue({
      code: "SPATIAL_OUTLIER",
      severity: "warning",
      rows: spatialOutliers.slice(0, 30).map((o) => o.row),
      message: `\u68C0\u6D4B\u5230 ${spatialOutliers.length} \u4E2A\u6F5C\u5728\u7A7A\u95F4\u79BB\u7FA4\u70B9\uFF08\u9608\u503C ${spatialOutliers[0].thresholdKm} km\uFF09\uFF1A${examples.join("\uFF1B")}\u3002\u8BF7\u786E\u8BA4\u662F\u5426\u4E3A\u5F55\u5165\u9519\u4F4D\u6216\u8DE8\u533A\u98DE\u70B9\u3002`
    });
  }
  const NON_EXCLUSION_CODES = /* @__PURE__ */ new Set([
    "SWAPPED_LON_LAT",
    "DMS_NORMALIZED",
    "LOW_PRECISION",
    "DUP_POINT",
    "OUTSIDE_CHINA",
    "CRS_OVERRIDE",
    "SPATIAL_OUTLIER",
    "EQUAL_LON_LAT",
    "CENTROID_PLACEHOLDER",
    "COMBINED_COORD_SPLIT",
    "SHEET_AUTO_SELECTED",
    "PROJECTED_COORDS_DETECTED"
  ]);
  const errorRecords = records.filter((r) => r.status === "error");
  const excludedRows = errorRecords.map((r) => {
    const primary = r.codes.filter((code) => !NON_EXCLUSION_CODES.has(code));
    return { row: r.row, codes: primary.length > 0 ? primary : [...r.codes] };
  });
  const crsCounts = {};
  for (const r of validRecords) {
    const key = r.sourceCrs ?? "unknown";
    crsCounts[key] = (crsCounts[key] ?? 0) + 1;
  }
  const stats = {
    totalRows: records.length,
    validRows: validRecords.length,
    errorRows: errorRecords.length,
    dmsNormalized: dmsRows.length,
    swappedFixed: Boolean(swapEvidence),
    lowPrecisionRows: lowPrecisionRows.length,
    duplicateGroups: duplicateGroups.length,
    duplicateRows: duplicateRows.length,
    outsideChinaRows: regionChina ? outside.length : 0,
    spatialOutlierRows: spatialOutliers.length,
    equalCoordRows: hygiene.equalRows.length,
    centroidPlaceholderRows: hygiene.centroidRows.length,
    combinedSplitRows: columns.combinedSplit ? columns.combinedSplitCount : 0,
    inChinaRows: inChina.length,
    perRowCrsRows: validHasPerRowCrs ? validRecords.filter((r) => hasPerRowCrs && dataset.perRowCrs[r.index] != null).length : 0,
    crsCounts,
    region: regionChina ? "china" : "global"
  };
  let verdict;
  if (blocking || validRecords.length === 0) {
    verdict = "blocked";
    if (validRecords.length === 0 && !issues.some((i) => i.severity === "error")) {
      addIssue({ code: "NO_VALID_ROWS", severity: "error", message: "\u6CA1\u6709\u4EFB\u4F55\u4E00\u884C\u53EF\u4EE5\u89E3\u6790\u4E3A\u6709\u6548\u7ECF\u7EAC\u5EA6\u3002" });
    }
  } else if (projectedNeedsConfirm || missingCrs.length > 0) {
    verdict = "needs_confirmation";
  } else {
    verdict = "ready";
  }
  const wgs84ForAudit = [];
  const points = validRecords.map((r) => {
    const [lon, lat] = projectedNeedsConfirm && projectedHint?.suggestedCrs && isValidProjectedRange(r.lon, r.lat, projectedHint.suggestedCrs) ? toWgs84(r.lon, r.lat, projectedHint.suggestedCrs) : r.sourceCrs && !isGeographic(r.sourceCrs) ? toWgs84(r.lon, r.lat, r.sourceCrs) : [r.lon, r.lat];
    if (Number.isFinite(lon) && Number.isFinite(lat) && Math.abs(lon) <= 180 && Math.abs(lat) <= 90) {
      wgs84ForAudit.push({ lon, lat });
    }
    const fixed = r.swapped || r.dms || r.codes.length > 0;
    const codes = r.codes.length > 0 ? `\uFF08${r.codes.join("\u3001")}\uFF09` : "";
    return {
      lon,
      lat,
      status: fixed ? "fixed" : "ok",
      label: r.label,
      title: `${r.label ? `${r.label} \xB7 ` : ""}\u7B2C ${r.row} \u884C${codes}`
    };
  });
  const scienceAudit = runSpatialScienceAudit(wgs84ForAudit, { duplicateRows: duplicateRows.length });
  const sources = [...new Set(validRecords.map((r) => r.sourceCrs ?? "unknown"))].sort();
  return {
    tool: TOOL_NAME,
    version: TOOL_VERSION,
    verdict,
    input: {
      path: dataset.inputPath,
      name: dataset.fileName,
      format: dataset.format,
      bytes: dataset.bytes,
      sha256: dataset.sha256,
      rows: records.length,
      columns: headers,
      encoding: dataset.encoding,
      delimiter: dataset.delimiter,
      sheetName: dataset.sheetName,
      sheetAutoSelected: Boolean(dataset.sheetAutoSelected)
    },
    mapping: {
      kind: "table",
      lon: { name: columns.lonName, index: columns.lonIndex, source: columns.lonSource },
      lat: { name: columns.latName, index: columns.latIndex, source: columns.latSource },
      crsColumn: columns.crsColumnName,
      label: columns.labelName,
      notes: [...columns.notes],
      swapped: Boolean(swapEvidence),
      combinedSplit: Boolean(columns.combinedSplit)
    },
    crs: {
      resolution,
      sources,
      perRow: validHasPerRowCrs,
      headerHint: hintCrs,
      hintEvidence: dataset.fromHint ? dataset.fromHint.evidence : null,
      hypotheses,
      questionForUser,
      projectedHint
    },
    stats,
    scienceAudit,
    issues,
    issueCounts: countIssues(issues),
    excludedRows,
    records,
    points
  };
}
function analyzeGeoJson(dataset, options) {
  const { geo, geoInfo, declaredCrs } = dataset;
  const issues = [];
  const addIssue = (issue) => {
    issues.push(issue);
    return issue;
  };
  const explicitFrom = dataset.explicitFrom;
  let crs = null;
  let resolution = "unknown";
  let blocking = false;
  if (explicitFrom) {
    crs = explicitFrom;
    resolution = "explicit";
  } else if (declaredCrs.unsupported) {
    blocking = true;
    addIssue({
      code: "UNSUPPORTED_CRS",
      severity: "error",
      message: `GeoJSON \u58F0\u660E\u7684\u5750\u6807\u7CFB\u300C${declaredCrs.unsupported}\u300D\u6682\u4E0D\u652F\u6301\u3002`,
      evidence: "\u8BF7\u5148\u7528 GIS \u8F6F\u4EF6\u8F6C\u6362\u4E3A WGS84/GCJ02/BD09/EPSG:3857\uFF0C\u6216\u7528 from \u53C2\u6570\u6307\u5B9A\u5B9E\u9645\u5750\u6807\u7CFB\u3002"
    });
  } else {
    crs = declaredCrs.crs;
    resolution = declaredCrs.raw ? "explicit" : declaredCrs.formatDefault ? declaredCrs.formatDefault.toLowerCase() : "geojson";
    if (!declaredCrs.raw) {
      const label2 = declaredCrs.formatDefault ? `${declaredCrs.formatDefault} \u89C4\u8303` : "RFC 7946 \u7EA6\u5B9A";
      addIssue({ code: "CRS_DEFAULT", severity: "info", message: `${declaredCrs.formatDefault ?? "GeoJSON"} \u672A\u58F0\u660E\u5750\u6807\u7CFB\uFF0C\u6309 ${label2} \u89C6\u4E3A WGS84\u3002` });
    }
  }
  let features;
  if (geo.type === "FeatureCollection") features = geo.features;
  else if (geo.type === "Feature") features = [geo];
  else features = [{ type: "Feature", geometry: geo, properties: {} }];
  const records = [];
  let positionIndex = 0;
  features.forEach((feature, fi) => {
    const props = feature && typeof feature.properties === "object" && feature.properties !== null ? feature.properties : {};
    const labelRaw = props.name ?? props.\u540D\u79F0 ?? props.\u5730\u540D ?? props.site ?? props.station ?? props.id ?? "";
    const label2 = String(labelRaw).trim();
    let featurePositionIndex = 0;
    forEachPosition(feature ? feature.geometry : null, (pos) => {
      const rec = {
        index: positionIndex,
        row: fi + 1,
        featureIndex: fi,
        featurePositionIndex,
        lon: pos[0],
        lat: pos[1],
        rawLon: pos[0],
        rawLat: pos[1],
        dms: false,
        swapped: false,
        lowPrecision: false,
        label: label2,
        sourceCrs: crs,
        status: "valid",
        codes: []
      };
      positionIndex += 1;
      featurePositionIndex += 1;
      const lonIsNumber = typeof rec.lon === "number" && Number.isFinite(rec.lon);
      const latIsNumber = typeof rec.lat === "number" && Number.isFinite(rec.lat);
      if (!lonIsNumber || !latIsNumber) {
        rec.status = "error";
        rec.codes.push("UNPARSEABLE_COORD");
        addIssue({ code: "UNPARSEABLE_COORD", severity: "error", row: fi + 1, message: `\u7B2C ${fi + 1} \u4E2A\u8981\u7D20\u542B\u65E0\u6CD5\u89E3\u6790\u7684\u5750\u6807\uFF08lon=${preview(pos[0])}, lat=${preview(pos[1])}\uFF09\uFF1B\u5750\u6807\u5FC5\u987B\u662F\u6570\u5B57\u3002` });
      } else if (crs === "epsg3857") {
        if (!isWebMercatorRange(rec.lon, rec.lat)) {
          rec.status = "error";
          rec.codes.push("OUT_OF_RANGE");
          addIssue({ code: "OUT_OF_RANGE", severity: "error", row: fi + 1, message: `\u7B2C ${fi + 1} \u4E2A\u8981\u7D20\u7684\u6295\u5F71\u5750\u6807\u8D85\u51FA EPSG:3857 \u8303\u56F4\uFF08${preview(pos[0])}, ${preview(pos[1])}\uFF09\u3002` });
        }
      } else if (crs && isProjectedCrsId(crs)) {
        if (!isValidProjectedRange(rec.lon, rec.lat, crs)) {
          rec.status = "error";
          rec.codes.push("OUT_OF_RANGE");
          addIssue({ code: "OUT_OF_RANGE", severity: "error", row: fi + 1, message: `\u7B2C ${fi + 1} \u4E2A\u8981\u7D20\u7684\u6295\u5F71\u5750\u6807\u8D85\u51FA ${getCrsLabel(crs)} \u8303\u56F4\uFF08${preview(pos[0])}, ${preview(pos[1])}\uFF09\u3002` });
        }
      } else if (Math.abs(rec.lon) > 180 || Math.abs(rec.lat) > 90) {
        rec.status = "error";
        rec.codes.push("OUT_OF_RANGE");
        addIssue({ code: "OUT_OF_RANGE", severity: "error", row: fi + 1, message: `\u7B2C ${fi + 1} \u4E2A\u8981\u7D20\u5B58\u5728\u8D85\u51FA\u7ECF\u7EAC\u5EA6\u8303\u56F4\u7684\u5750\u6807\uFF08lon=${preview(pos[0])}, lat=${preview(pos[1])}\uFF09\u3002` });
      } else if (rec.lon === 0 && rec.lat === 0) {
        rec.status = "error";
        rec.codes.push("ZERO_COORD");
        addIssue({ code: "ZERO_COORD", severity: "error", row: fi + 1, message: `\u7B2C ${fi + 1} \u4E2A\u8981\u7D20\u5750\u6807\u4E3A (0, 0)\u3002` });
      }
      records.push(rec);
    });
  });
  const positionCountByFeature = /* @__PURE__ */ new Map();
  for (const r of records) {
    if (r.codes.includes("EMPTY_GEOMETRY")) continue;
    positionCountByFeature.set(r.featureIndex, (positionCountByFeature.get(r.featureIndex) ?? 0) + 1);
  }
  features.forEach((feature, fi) => {
    if (positionCountByFeature.get(fi) !== void 0) return;
    const props = feature && typeof feature.properties === "object" && feature.properties !== null ? feature.properties : {};
    const labelRaw = props.name ?? props.\u540D\u79F0 ?? props.\u5730\u540D ?? props.site ?? props.station ?? props.id ?? "";
    records.push({
      index: positionIndex,
      row: fi + 1,
      featureIndex: fi,
      featurePositionIndex: 0,
      lon: null,
      lat: null,
      rawLon: null,
      rawLat: null,
      dms: false,
      swapped: false,
      lowPrecision: false,
      label: String(labelRaw).trim(),
      sourceCrs: crs,
      status: "error",
      codes: ["EMPTY_GEOMETRY"]
    });
    positionIndex += 1;
    addIssue({ code: "EMPTY_GEOMETRY", severity: "error", row: fi + 1, message: `\u7B2C ${fi + 1} \u4E2A\u8981\u7D20\u6CA1\u6709\u53EF\u7528\u7684\u5750\u6807\u4F4D\u7F6E\uFF08geometry \u4E3A null\u3001\u7F3A\u5C11 coordinates \u6216\u4E3A\u7A7A\uFF09\u3002` });
  });
  const badFeatures = /* @__PURE__ */ new Set();
  for (const r of records) {
    if (r.status === "error") badFeatures.add(r.featureIndex);
  }
  const partialFeatures = /* @__PURE__ */ new Set();
  for (const r of records) {
    if (r.status === "valid" && badFeatures.has(r.featureIndex)) {
      r.status = "error";
      r.codes.push("FEATURE_EXCLUDED");
      partialFeatures.add(r.featureIndex);
    }
  }
  if (partialFeatures.size > 0) {
    const partialRows = [...partialFeatures].map((i) => i + 1).sort((a, b) => a - b);
    addIssue({
      code: "PARTIAL_FEATURE",
      severity: "warning",
      rows: partialRows.slice(0, 30),
      message: `${partialRows.length} \u4E2A\u8981\u7D20\u56E0\u542B\u65E0\u6548\u5750\u6807\u88AB\u6574\u4F53\u5254\u9664\uFF08\u5305\u62EC\u5176\u4E2D\u6709\u6548\u7684\u9876\u70B9\uFF09\uFF1B\u6E05\u6D17\u7ED3\u679C\u4E0D\u4F1A\u4FDD\u7559\u8FD9\u4E9B\u8981\u7D20\uFF0C\u8BE6\u89C1 excluded\u3002`
    });
  }
  const validRecords = records.filter((r) => r.status === "valid");
  if (validRecords.length === 0 && !blocking) {
    blocking = true;
    addIssue({ code: "NO_VALID_ROWS", severity: "error", message: "GeoJSON \u4E2D\u6CA1\u6709\u4EFB\u4F55\u6709\u6548\u7684\u5750\u6807\u4F4D\u7F6E\u3002" });
  }
  const geoValid = validRecords.filter((r) => !r.sourceCrs || isGeographic(r.sourceCrs));
  const inChina = geoValid.filter((r) => insideChina(r.lon, r.lat));
  const outside = geoValid.filter((r) => !insideChina(r.lon, r.lat));
  const regionMode = options.region ?? "auto";
  let regionChina = false;
  if (regionMode === "china") regionChina = geoValid.length > 0;
  else if (regionMode === "auto") regionChina = geoValid.length > 0 && inChina.length / geoValid.length >= 0.7;
  if (regionChina && outside.length > 0) {
    for (const r of outside) r.codes.push("OUTSIDE_CHINA");
    addIssue({
      code: "OUTSIDE_CHINA",
      severity: "warning",
      message: `${outside.length} \u4E2A\u5750\u6807\u4F4D\u7F6E\u843D\u5728\u4E2D\u56FD\u5927\u81F4\u8303\u56F4\uFF08\u7ECF\u5EA6 73\u2013136\xB0E\uFF0C\u7EAC\u5EA6 3\u201354\xB0N\uFF09\u4E4B\u5916\uFF1B\u82E5\u7814\u7A76\u533A\u4E0D\u5728\u4E2D\u56FD\u8BF7\u5FFD\u7565\u3002`,
      rows: [...new Set(outside.slice(0, 30).map((r) => r.row))]
    });
  }
  const missingCrs = validRecords.filter((r) => r.sourceCrs === null);
  let hypotheses = [];
  let questionForUser = null;
  let verdict;
  if (blocking || validRecords.length === 0) {
    verdict = "blocked";
  } else if (missingCrs.length > 0) {
    verdict = "needs_confirmation";
    hypotheses = buildHypotheses(missingCrs);
    questionForUser = buildQuestion();
  } else {
    verdict = "ready";
  }
  const excludedByRow = /* @__PURE__ */ new Map();
  for (const r of records) {
    if (r.status !== "error") continue;
    if (!excludedByRow.has(r.row)) excludedByRow.set(r.row, /* @__PURE__ */ new Set());
    for (const code of r.codes) excludedByRow.get(r.row).add(code);
  }
  const excludedRows = [...excludedByRow.entries()].sort((a, b) => a[0] - b[0]).map(([row, codeSet]) => {
    const codes = [...codeSet];
    const primary = codes.filter((code) => code !== "FEATURE_EXCLUDED");
    return { row, codes: primary.length > 0 ? primary : codes };
  });
  const crsCounts = {};
  for (const r of validRecords) {
    const key = r.sourceCrs ?? "unknown";
    crsCounts[key] = (crsCounts[key] ?? 0) + 1;
  }
  const stats = {
    // GeoJSON 以「坐标位置」为记录粒度（与 validRows / errorRows / excluded 一致）；featureCount 记录要素数。
    totalRows: records.length,
    validRows: validRecords.length,
    errorRows: records.length - validRecords.length,
    positions: records.length,
    featureCount: features.length,
    dmsNormalized: 0,
    swappedFixed: false,
    lowPrecisionRows: 0,
    duplicateGroups: 0,
    duplicateRows: 0,
    outsideChinaRows: regionChina ? outside.length : 0,
    inChinaRows: inChina.length,
    perRowCrsRows: 0,
    crsCounts,
    region: regionChina ? "china" : "global"
  };
  const points = validRecords.map((r) => {
    const [lon, lat] = displayPoint(r);
    const fixed = r.codes.length > 0;
    const codes = r.codes.length > 0 ? `\uFF08${r.codes.join("\u3001")}\uFF09` : "";
    return {
      lon,
      lat,
      status: fixed ? "fixed" : "ok",
      label: r.label,
      title: `${r.label ? `${r.label} \xB7 ` : ""}\u8981\u7D20 ${r.row}${codes}`
    };
  });
  const scienceAudit = runSpatialScienceAudit(
    points.filter((p2) => Number.isFinite(p2.lon) && Number.isFinite(p2.lat)),
    { duplicateRows: 0 }
  );
  return {
    tool: TOOL_NAME,
    version: TOOL_VERSION,
    verdict,
    input: {
      path: dataset.inputPath,
      name: dataset.fileName,
      format: dataset.format,
      bytes: dataset.bytes,
      sha256: dataset.sha256,
      rows: features.length,
      columns: null,
      encoding: null,
      delimiter: null,
      sheetName: null
    },
    mapping: {
      kind: "geojson",
      geometryTypes: geoInfo.geometryTypes,
      featureCount: geoInfo.featureCount,
      positionCount: records.length,
      bbox: geoInfo.bbox,
      notes: [],
      swapped: false
    },
    crs: {
      resolution,
      sources: [...new Set(validRecords.map((r) => r.sourceCrs ?? "unknown"))].sort(),
      perRow: false,
      headerHint: null,
      hintEvidence: null,
      hypotheses,
      questionForUser
    },
    stats,
    scienceAudit,
    issues,
    issueCounts: countIssues(issues),
    excludedRows,
    records,
    points,
    geo
  };
}
function toPublicSummary(analysis, options = {}) {
  const maxIssues = options.maxIssues ?? 100;
  const maxExcluded = options.maxExcluded ?? 200;
  const sorted = sortIssues(analysis.issues);
  const issueCounts = analysis.issueCounts;
  const excludedRows = analysis.excludedRows.slice(0, maxExcluded);
  const nextSteps = [];
  if (analysis.verdict === "blocked") {
    if (analysis.crs?.projectedHint?.suggestedCrs) {
      nextSteps.push(`\u68C0\u6D4B\u5230\u6295\u5F71\u5750\u6807 ${analysis.crs.projectedHint.label ?? analysis.crs.projectedHint.suggestedCrs}\uFF1B\u5982\u786E\u8BA4\u65E0\u8BEF\uFF0C\u8BF7\u4F20\u5165 from="${analysis.crs.projectedHint.suggestedCrs}" \u91CD\u65B0\u8C03\u7528 geodoctor_inspect \u6216 geodoctor_convert\u3002`);
    } else {
      nextSteps.push("\u6839\u636E issues \u4E2D\u7684\u963B\u65AD\u9879\uFF08error\uFF09\u4FEE\u6B63\u8F93\u5165\u6587\u4EF6\u6216\u53C2\u6570\u540E\u91CD\u65B0\u8C03\u7528 geodoctor_inspect\u3002");
    }
  } else if (analysis.verdict === "needs_confirmation") {
    if (analysis.crs?.projectedHint?.kind === "gk_zone" && analysis.crs.projectedHint.suggestedCrs) {
      nextSteps.push(`\u628A crs.questionForUser \u5C55\u793A\u7ED9\u7528\u6237\u786E\u8BA4\u843D\u70B9\u4F4D\u7F6E\uFF1B\u786E\u8BA4\u540E\u8C03\u7528 geodoctor_convert({ path, from: "${analysis.crs.projectedHint.suggestedCrs}" })\u3002`);
    } else {
      nextSteps.push("\u628A crs.questionForUser \u4E0E crs.hypotheses \u7684\u4F4D\u79FB\u8868\u5C55\u793A\u7ED9\u7528\u6237\uFF0C\u8BF7\u7528\u6237\u786E\u8BA4\u6570\u636E\u6765\u6E90\u5750\u6807\u7CFB\uFF08\u53EA\u95EE\u8FD9\u4E00\u4E2A\u95EE\u9898\uFF09\u3002");
      nextSteps.push("\u82E5\u7528\u6237\u4E0D\u786E\u5B9A\u6216\u5FD8\u8BB0\u6765\u6E90\uFF1A\u2460 \u4F18\u5148\u95EE\u662F\u5426\u6709\u540C\u533A\u57DF\u53C2\u8003\u6587\u4EF6\u6216 1 \u4E2A\u5DF2\u77E5\u5730\u6807\u5750\u6807\uFF0C\u8C03\u7528 geodoctor_diagnose_crs \u53CD\u63A8\uFF1B\u2461 \u90FD\u6CA1\u6709\u65F6\u53EF\u8C03\u7528 geodoctor_convert({ path, hypothesisPreview: true }) \u5BFC\u51FA\u4E09\u5047\u8BBE\u5BF9\u7167\u56FE\u5C42\u62D6\u8FDB QGIS \u53E0\u5E95\u56FE\u786E\u8BA4\u3002");
      nextSteps.push("\u786E\u8BA4\u540E\u8C03\u7528 geodoctor_convert \u5E76\u4F20\u5165 from=\u786E\u8BA4\u7684\u5750\u6807\u7CFB\uFF1B\u4E0D\u8981\u628A\u5047\u8BBE\u5F53\u7ED3\u8BBA\u3002");
    }
  } else {
    nextSteps.push("\u6765\u6E90\u5750\u6807\u7CFB\u5DF2\u786E\u5B9A\uFF1B\u5982\u9700\u6E05\u6D17\u3001\u8F6C\u6362\u5E76\u751F\u6210\u62A5\u544A\uFF0C\u8C03\u7528 geodoctor_convert\uFF08from \u53EF\u7701\u7565\uFF09\u3002");
  }
  if (analysis.stats.errorRows > 0 && analysis.verdict !== "blocked") {
    nextSteps.push(`\u6709 ${analysis.stats.errorRows} \u884C\u65E0\u6548\u5750\u6807\u4F1A\u5728\u8F6C\u6362\u65F6\u88AB\u5254\u9664\uFF0C\u8F6C\u6362\u7ED3\u679C\u4F1A\u9010\u4E00\u5217\u51FA\u88AB\u5254\u9664\u7684\u884C\u53F7\u3002`);
  }
  if (analysis.issues.some((i) => i.code === "DMS_NORMALIZED" || i.code === "SWAPPED_LON_LAT")) {
    nextSteps.push("\u4F53\u68C0\u5DF2\u81EA\u52A8\u4FEE\u6B63\u53CD\u5E8F/\u5EA6\u5206\u79D2\uFF0C\u539F\u503C\u4F1A\u4FDD\u7559\u5728\u6E05\u6D17\u7ED3\u679C\u7684\u539F\u5217\u4E2D\u4F9B\u6838\u5BF9\u3002");
  }
  return {
    verdict: analysis.verdict,
    input: analysis.input,
    mapping: analysis.mapping,
    crs: analysis.crs,
    stats: analysis.stats,
    scienceAudit: analysis.scienceAudit ?? null,
    issueCounts,
    issueTotal: sorted.length,
    issues: sorted.slice(0, maxIssues),
    issuesTruncated: sorted.length > maxIssues,
    excludedRows,
    excludedRowsTruncated: analysis.excludedRows.length > maxExcluded,
    nextSteps
  };
}
function requireCrs(value, fieldName) {
  const crs = normalizeCrsName(value);
  if (!crs) {
    throw new GeodoctorError("INVALID_CRS", `\u65E0\u6CD5\u8BC6\u522B\u7684${fieldName}\uFF1A${value}`, "\u652F\u6301 wgs84\u3001cgcs2000\u3001gcj02\u3001bd09\u3001epsg3857\uFF0C\u4EE5\u53CA CGCS2000 3\xB0/6\xB0 \u9AD8\u65AF-\u514B\u5415\u683C\uFF08\u5982 EPSG:4527\uFF09\u548C WGS84 UTM\uFF08\u5982 EPSG:32650\uFF09\u3002");
  }
  return crs;
}

// src/convert.js
import { existsSync, mkdirSync, statSync as statSync2, writeFileSync } from "node:fs";
import { basename as basename4, extname as extname2, join, resolve } from "node:path";
import { createHash as createHash2 } from "node:crypto";

// src/svgmap.js
var MAX_POINTS = 2e3;
var MIN_SPAN_DEG = 0.01;
var EARTH_RADIUS_KM = 6371.0088;
var DEFAULT_WIDTH = 880;
var DEFAULT_HEIGHT = 560;
var MIN_WIDTH = 320;
var MIN_HEIGHT = 240;
var MAX_SIZE = 1e4;
var DEFAULT_TITLE = "\u79D1\u7814\u6837\u70B9\u5206\u5E03\u793A\u610F\u56FE";
var DEFAULT_NOTE = "\u793A\u610F\u5730\u56FE\uFF1A\u4EC5\u5C55\u793A\u70B9\u4F4D\uFF0C\u4E0D\u542B\u884C\u653F\u754C\u7EBF\uFF1B\u5E95\u56FE\u4E0E\u5BA1\u56FE\u53F7\u8981\u6C42\u89C1\u62A5\u544A\u8BF4\u660E\u3002";
var DEFAULT_MAX_LABELS = 12;
var LABEL_DX = 7;
var LABEL_DY = -7;
var LABEL_FONT_SIZE = 11;
var FONT_FAMILY = "system-ui, -apple-system, 'Segoe UI', 'Microsoft YaHei', 'PingFang SC', sans-serif";
var FONT_ATTR = `font-family="${FONT_FAMILY}"`;
var COLORS = {
  title: "#0f172a",
  muted: "#64748b",
  canvas: "#ffffff",
  plotBg: "#f8fafc",
  border: "#e2e8f0",
  grid: "#e2e8f0",
  label: "#334155",
  note: "#94a3b8"
};
var STATUS_ORDER = ["ok", "fixed", "error"];
var STATUS_INFO = {
  ok: { label: "\u6B63\u5E38", fill: "#2563eb", stroke: "#ffffff" },
  fixed: { label: "\u5DF2\u4FEE\u6B63", fill: "#d97706", stroke: "#ffffff" },
  error: { label: "\u5F02\u5E38", fill: "#ffffff", stroke: "#dc2626" }
};
function escapeXml(value) {
  return String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function fmt(value, digits = 2) {
  const safe = Number.isFinite(value) ? value : 0;
  const fixed = (safe === 0 ? 0 : safe).toFixed(digits);
  return /^-0(?:\.0+)?$/.test(fixed) ? fixed.slice(1) : fixed;
}
function clamp(value, min, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}
function resolveSize(value, fallback, min) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min) return fallback;
  return Math.min(Math.round(value), MAX_SIZE);
}
function resolveMaxLabels(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_MAX_LABELS;
  return Math.max(0, Math.floor(value));
}
function resolveText(value, fallback) {
  if (typeof value === "string" && value.trim() !== "") return value.trim();
  return fallback;
}
function normalizePoints(points) {
  if (!Array.isArray(points)) return [];
  const result = [];
  for (let i = 0; i < points.length; i += 1) {
    const raw = points[i];
    if (raw === null || typeof raw !== "object") continue;
    const lon = raw.lon;
    const lat = raw.lat;
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
    let status = "ok";
    if (raw.status === "fixed" || raw.status === "error") status = raw.status;
    const label2 = typeof raw.label === "string" ? raw.label.trim() : "";
    const title = typeof raw.title === "string" ? raw.title.trim() : "";
    result.push({
      lon: clamp(lon, -180, 180),
      lat: clamp(lat, -90, 90),
      ...Number.isFinite(raw.origLon) && Number.isFinite(raw.origLat) ? { origLon: clamp(raw.origLon, -180, 180), origLat: clamp(raw.origLat, -90, 90) } : {},
      status,
      label: label2,
      title,
      ordinal: result.length + 1
    });
  }
  return result;
}
function estimateTextWidth(text, fontSize) {
  let em = 0;
  for (const ch of String(text)) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 11904) em += 1;
    else if (code >= 65 && code <= 90) em += 0.68;
    else em += 0.58;
  }
  return em * fontSize;
}
function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const a = sinLat * sinLat + Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * sinLon * sinLon;
  const c2 = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - Math.min(1, a))));
  return EARTH_RADIUS_KM * c2;
}
function decimalsForStep(step) {
  if (step >= 1) return 0;
  if (step >= 0.1) return 1;
  if (step >= 0.01) return 2;
  if (step >= 1e-3) return 3;
  return 4;
}
function computeTicks(min, max) {
  const range = max - min;
  if (!Number.isFinite(range) || range <= 0) {
    return { step: 1, decimals: 0, values: [] };
  }
  const baseExp = Math.floor(Math.log10(range));
  for (let e = baseExp + 2; e >= baseExp - 8; e -= 1) {
    for (const mult of [5, 2, 1]) {
      const step = mult * 10 ** e;
      if (!Number.isFinite(step) || step <= 0) continue;
      const qMin = min / step;
      const qMax = max / step;
      const kStart = Math.ceil(qMin - Math.max(1, Math.abs(qMin)) * 1e-12);
      const kEnd = Math.floor(qMax + Math.max(1, Math.abs(qMax)) * 1e-12);
      const count = kEnd - kStart + 1;
      if (count < 3) continue;
      let first = kStart;
      let last = kEnd;
      while (last - first + 1 > 6) {
        const leftGap = first * step - min;
        const rightGap = max - last * step;
        if (leftGap <= rightGap) first += 1;
        else last -= 1;
      }
      const values = [];
      for (let k = first; k <= last; k += 1) values.push(k * step);
      return { step, decimals: decimalsForStep(step), values };
    }
  }
  return { step: range / 4, decimals: decimalsForStep(range / 4), values: [min + range * 0.25, min + range * 0.5, min + range * 0.75] };
}
function formatLatLabel(value, decimals) {
  const text = Math.abs(value).toFixed(decimals);
  return `${text}\xB0${value < 0 ? "S" : "N"}`;
}
function formatLonLabel(value, decimals) {
  const text = Math.abs(value).toFixed(decimals);
  return `${text}\xB0${value < 0 ? "W" : "E"}`;
}
function chooseScaleBar(kmPerPx) {
  const safe = Number.isFinite(kmPerPx) && kmPerPx > 0 ? kmPerPx : 1;
  const MIN_PX = 70;
  const MAX_PX = 180;
  const TARGET_PX = 120;
  const minKm = safe * MIN_PX;
  const maxKm = safe * MAX_PX;
  const eFrom = Math.floor(Math.log10(minKm)) - 1;
  const eTo = Math.ceil(Math.log10(maxKm)) + 1;
  let best = null;
  for (let e = eFrom; e <= eTo; e += 1) {
    for (const mult of [1, 2, 5]) {
      const px = mult * 10 ** e / safe;
      if (px < MIN_PX || px > MAX_PX) continue;
      const dist = Math.abs(px - TARGET_PX);
      if (best === null || dist < best.dist) {
        best = { mult, e, px, dist };
      }
    }
  }
  const chosen = best ?? { mult: 1, e: 0, px: safe, dist: 0 };
  return { mult: chosen.mult, e: chosen.e, px: chosen.px };
}
function formatScaleLabel(mult, e) {
  if (e >= 0) return `${mult * 10 ** e} km`;
  return `${mult * 10 ** (e + 3)} m`;
}
function markerRadius(count) {
  if (count > 600) return 2.2;
  if (count > 200) return 2.8;
  if (count > 60) return 3.4;
  return 4;
}
function buildDesc(total, truncated, counts) {
  if (total === 0) {
    return "\u5171 0 \u4E2A\u70B9\u4F4D\uFF0C\u6682\u65E0\u53EF\u7ED8\u5236\u7684\u6709\u6548\u70B9\u4F4D\u3002";
  }
  const parts = [`\u5171 ${total} \u4E2A\u70B9\u4F4D`];
  if (truncated) parts.push(`\u6570\u636E\u91CF\u8F83\u5927\uFF0C\u4EC5\u7ED8\u5236\u524D ${MAX_POINTS} \u4E2A`);
  const stats = STATUS_ORDER.filter((status) => counts[status] > 0).map((status) => `${STATUS_INFO[status].label} ${counts[status]} \u4E2A`).join("\u3001");
  const errorNote = counts.error > 0 ? "\uFF0C\u5F02\u5E38\u70B9\u4EE5\u7EA2\u8272\u7A7A\u5FC3\u5706\u8868\u793A" : "";
  return `${parts.join("\uFF0C")}\uFF1B${stats}\uFF1B\u5C40\u90E8\u7B49\u8DDD\u5706\u67F1\u6295\u5F71\u793A\u610F\uFF0C\u4EC5\u5C55\u793A\u70B9\u4F4D\uFF0C\u4E0D\u542B\u884C\u653F\u754C\u7EBF${errorNote}\u3002`;
}
function buildSvgMap(points, options = {}) {
  const opts = options !== null && typeof options === "object" ? options : {};
  const width = resolveSize(opts.width, DEFAULT_WIDTH, MIN_WIDTH);
  const height = resolveSize(opts.height, DEFAULT_HEIGHT, MIN_HEIGHT);
  const maxLabels = resolveMaxLabels(opts.maxLabels);
  const avoidOverlap = opts.avoidLabelOverlap === true;
  const allPoints = normalizePoints(points);
  const total = allPoints.length;
  const truncated = total > MAX_POINTS;
  const drawn = truncated ? allPoints.slice(0, MAX_POINTS) : allPoints;
  const title = resolveText(opts.title, DEFAULT_TITLE);
  const subtitle = resolveText(opts.subtitle, `\u5171 ${total} \u4E2A\u6709\u6548\u70B9\u4F4D \xB7 WGS84 \xB7 \u5C40\u90E8\u7B49\u8DDD\u5706\u67F1\u6295\u5F71`);
  const note = resolveText(opts.note, DEFAULT_NOTE);
  const counts = { ok: 0, fixed: 0, error: 0 };
  for (const point of drawn) {
    counts[point.status] += 1;
  }
  let lonMin = -MIN_SPAN_DEG / 2;
  let lonMax = MIN_SPAN_DEG / 2;
  let latMin = -MIN_SPAN_DEG / 2;
  let latMax = MIN_SPAN_DEG / 2;
  if (drawn.length > 0) {
    lonMin = drawn[0].lon;
    lonMax = drawn[0].lon;
    latMin = drawn[0].lat;
    latMax = drawn[0].lat;
    for (const point of drawn) {
      if (point.lon < lonMin) lonMin = point.lon;
      if (point.lon > lonMax) lonMax = point.lon;
      if (point.lat < latMin) latMin = point.lat;
      if (point.lat > latMax) latMax = point.lat;
    }
  }
  const plot = { x: 24, y: 84, w: width - 48, h: height - 132 };
  const plotRight = plot.x + plot.w;
  const plotBottom = plot.y + plot.h;
  const padLeft = Math.min(64, Math.max(40, plot.w * 0.25));
  const padRight = Math.min(24, Math.max(16, plot.w * 0.05));
  const padTop = Math.min(64, Math.max(24, plot.h * 0.18));
  const padBottom = Math.min(44, Math.max(20, plot.h * 0.13));
  const innerLeft = plot.x + padLeft;
  const innerRight = plotRight - padRight;
  const innerTop = plot.y + padTop;
  const innerBottom = plotBottom - padBottom;
  const innerW = innerRight - innerLeft;
  const innerH = innerBottom - innerTop;
  const innerCx = innerLeft + innerW / 2;
  const innerCy = innerTop + innerH / 2;
  const lon0 = (lonMin + lonMax) / 2;
  const lat0 = (latMin + latMax) / 2;
  const cosLat = Math.max(Math.cos(lat0 * Math.PI / 180), 1e-6);
  const lonSpan = Math.max(lonMax - lonMin, MIN_SPAN_DEG);
  const latSpan = Math.max(latMax - latMin, MIN_SPAN_DEG);
  const scale = Math.min(innerW / (lonSpan * cosLat), innerH / latSpan);
  const projectX = (lon) => innerCx + (lon - lon0) * cosLat * scale;
  const projectY = (lat) => innerCy - (lat - lat0) * scale;
  const lonHalf = innerW / 2 / (scale * cosLat);
  const latHalf = innerH / 2 / scale;
  const lonTicks = computeTicks(Math.max(lon0 - lonHalf, -180), Math.min(lon0 + lonHalf, 180));
  const latTicks = computeTicks(Math.max(lat0 - latHalf, -90), Math.min(lat0 + latHalf, 90));
  const markerR = markerRadius(drawn.length);
  const markers = drawn.map((point) => ({
    ...point,
    cx: projectX(point.lon),
    cy: projectY(point.lat)
  }));
  const kmPerPx = haversineKm(lat0, lon0, lat0 + 1 / scale, lon0);
  const bar = chooseScaleBar(kmPerPx);
  const barLabel = formatScaleLabel(bar.mult, bar.e);
  const desc = buildDesc(total, truncated, counts);
  const ariaLabel = `${title}\uFF0C\u5171 ${total} \u4E2A\u70B9\u4F4D`;
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(ariaLabel)}" ${FONT_ATTR}>`);
  out.push(`  <title>${escapeXml(title)}</title>`);
  out.push(`  <desc>${escapeXml(desc)}</desc>`);
  out.push(`  <rect x="0" y="0" width="${width}" height="${height}" fill="${COLORS.canvas}"/>`);
  out.push('  <g class="header">');
  out.push(`    <text x="32" y="42" font-size="22" font-weight="700" fill="${COLORS.title}" ${FONT_ATTR}>${escapeXml(title)}</text>`);
  out.push(`    <text x="32" y="66" font-size="13" fill="${COLORS.muted}" ${FONT_ATTR}>${escapeXml(subtitle)}</text>`);
  out.push("  </g>");
  out.push(`  <rect class="plot-bg" x="${plot.x}" y="${plot.y}" width="${plot.w}" height="${plot.h}" rx="12" fill="${COLORS.plotBg}" stroke="${COLORS.border}" stroke-width="1"/>`);
  out.push('  <g class="graticule">');
  for (const value of latTicks.values) {
    const y = clamp(projectY(value), innerTop, innerBottom);
    out.push(`    <line x1="${fmt(innerLeft)}" y1="${fmt(y)}" x2="${fmt(innerRight)}" y2="${fmt(y)}" stroke="${COLORS.grid}" stroke-width="1" stroke-dasharray="3,3"/>`);
    out.push(`    <text x="${fmt(innerLeft - 8)}" y="${fmt(y + 4)}" text-anchor="end" font-size="11" fill="${COLORS.muted}" ${FONT_ATTR}>${escapeXml(formatLatLabel(value, latTicks.decimals))}</text>`);
  }
  for (const value of lonTicks.values) {
    const x = clamp(projectX(value), innerLeft, innerRight);
    out.push(`    <line x1="${fmt(x)}" y1="${fmt(innerTop)}" x2="${fmt(x)}" y2="${fmt(innerBottom)}" stroke="${COLORS.grid}" stroke-width="1" stroke-dasharray="3,3"/>`);
    out.push(`    <text x="${fmt(x)}" y="${plotBottom + 16}" text-anchor="middle" font-size="11" fill="${COLORS.muted}" ${FONT_ATTR}>${escapeXml(formatLonLabel(value, lonTicks.decimals))}</text>`);
  }
  out.push("  </g>");
  const shiftVectors = [];
  for (const marker of markers) {
    if (!Number.isFinite(marker.origLon) || !Number.isFinite(marker.origLat)) continue;
    const ox = projectX(marker.origLon);
    const oy = projectY(marker.origLat);
    const distPx = Math.hypot(marker.cx - ox, marker.cy - oy);
    if (distPx >= 3 && distPx <= Math.max(innerW, innerH)) {
      shiftVectors.push({ ox, oy, cx: marker.cx, cy: marker.cy });
    }
  }
  if (shiftVectors.length > 0) {
    out.push('  <g class="shift-vectors">');
    for (const v2 of shiftVectors) {
      out.push(`    <line x1="${fmt(v2.ox)}" y1="${fmt(v2.oy)}" x2="${fmt(v2.cx)}" y2="${fmt(v2.cy)}" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2"/>`);
      out.push(`    <circle cx="${fmt(v2.ox)}" cy="${fmt(v2.oy)}" r="2.5" fill="#ffffff" stroke="#64748b" stroke-width="1"/>`);
    }
    out.push("  </g>");
  }
  out.push('  <g class="points">');
  for (const marker of markers) {
    const info = STATUS_INFO[marker.status];
    const tooltip = marker.title !== "" ? marker.title : marker.label !== "" ? marker.label : `\u70B9\u4F4D ${marker.ordinal}`;
    out.push(`    <circle cx="${fmt(marker.cx)}" cy="${fmt(marker.cy)}" r="${markerR}" fill="${info.fill}" stroke="${info.stroke}" stroke-width="1.5"><title>${escapeXml(tooltip)}</title></circle>`);
  }
  out.push("  </g>");
  out.push('  <g class="labels">');
  let labelCount = 0;
  const placedBoxes = [];
  const legendStatuses = STATUS_ORDER.filter((status) => counts[status] > 0);
  const legendPadX = 12;
  const legendGap = 16;
  const legendItemsW = legendStatuses.reduce((sum, status) => sum + 15 + estimateTextWidth(STATUS_INFO[status].label, 12), 0);
  const legendWEstimate = legendPadX * 2 + legendItemsW + Math.max(0, legendStatuses.length - 1) * legendGap;
  const legendBox = { x1: plot.x + 16, y1: plot.y + 12, x2: plot.x + 16 + legendWEstimate, y2: plot.y + 12 + 40 };
  const northX = plot.x + plot.w - 40;
  const northBox = { x1: northX - 18, y1: plot.y + 4, x2: northX + 18, y2: plot.y + 68 };
  const scaleCardX = plot.x + 16;
  const scaleCardH = 28;
  const scaleCardY = Math.min(innerBottom + 10, plotBottom - scaleCardH - 4);
  const scaleBox = { x1: scaleCardX, y1: scaleCardY - 4, x2: scaleCardX + bar.px + 28, y2: scaleCardY + scaleCardH + 4 };
  const boxesOverlap = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
  const usableLabelWidth = innerRight - innerLeft - 4;
  for (const marker of markers) {
    if (labelCount >= maxLabels) break;
    if (marker.label === "") continue;
    const labelWidth = estimateTextWidth(marker.label, LABEL_FONT_SIZE);
    if (avoidOverlap && labelWidth > usableLabelWidth) continue;
    let lx = marker.cx + LABEL_DX;
    let ly = marker.cy + LABEL_DY;
    const maxX = innerRight - 2 - labelWidth;
    if (lx > maxX) lx = maxX;
    if (lx < innerLeft + 2) lx = innerLeft + 2;
    const minY = innerTop + LABEL_FONT_SIZE;
    if (ly < minY) ly = minY;
    if (avoidOverlap) {
      const box = { x1: lx - 1, y1: ly - LABEL_FONT_SIZE, x2: lx + labelWidth + 1, y2: ly + 3 };
      const checkCorners = plot.w >= 480 && plot.h >= 300;
      if (boxesOverlap(box, legendBox) || checkCorners && (boxesOverlap(box, northBox) || boxesOverlap(box, scaleBox)) || placedBoxes.some((placed) => boxesOverlap(box, placed))) {
        continue;
      }
      placedBoxes.push(box);
    }
    out.push(`    <text x="${fmt(lx)}" y="${fmt(ly)}" font-size="${LABEL_FONT_SIZE}" fill="${COLORS.label}" stroke="${COLORS.plotBg}" stroke-width="3" stroke-linejoin="round" paint-order="stroke" ${FONT_ATTR}>${escapeXml(marker.label)}</text>`);
    labelCount += 1;
  }
  out.push("  </g>");
  const presentStatuses = STATUS_ORDER.filter((status) => counts[status] > 0);
  if (presentStatuses.length > 0) {
    const legendX = plot.x + 16;
    const legendY = plot.y + 12;
    const legendH = 28;
    const padX = 12;
    const gap = 16;
    const dotR = 5;
    const legendItems = [];
    let cursor = legendX + padX;
    for (const status of presentStatuses) {
      const info = STATUS_INFO[status];
      const textW = estimateTextWidth(info.label, 12);
      const cy = legendY + legendH / 2;
      legendItems.push(`    <circle cx="${fmt(cursor + dotR)}" cy="${fmt(cy)}" r="${dotR}" fill="${info.fill}" stroke="${info.stroke}" stroke-width="1.5"/>`);
      legendItems.push(`    <text x="${fmt(cursor + 15)}" y="${fmt(cy + 4)}" font-size="12" fill="${COLORS.label}" ${FONT_ATTR}>${escapeXml(info.label)}</text>`);
      cursor += 15 + textW + gap;
    }
    const legendW = cursor - gap + padX - legendX;
    out.push('  <g class="legend">');
    out.push(`    <rect x="${fmt(legendX)}" y="${fmt(legendY)}" width="${fmt(legendW)}" height="${fmt(legendH)}" rx="6" fill="${COLORS.canvas}" stroke="${COLORS.border}" stroke-width="1"/>`);
    for (const item of legendItems) out.push(item);
    out.push("  </g>");
  }
  const nx = plot.x + plot.w - 40;
  const ny = plot.y;
  out.push('  <g class="north-arrow">');
  out.push(`    <text x="${fmt(nx)}" y="${fmt(ny + 24)}" text-anchor="middle" font-size="13" font-weight="700" fill="${COLORS.title}" ${FONT_ATTR}>N</text>`);
  out.push(`    <polygon points="${fmt(nx)},${fmt(ny + 30)} ${fmt(nx - 6)},${fmt(ny + 50)} ${fmt(nx + 6)},${fmt(ny + 50)}" fill="${COLORS.title}"/>`);
  out.push(`    <line x1="${fmt(nx)}" y1="${fmt(ny + 50)}" x2="${fmt(nx)}" y2="${fmt(ny + 62)}" stroke="${COLORS.title}" stroke-width="2"/>`);
  out.push("  </g>");
  const cardX = plot.x + 16;
  const cardH = 28;
  const cardW = bar.px + 24;
  const cardY = Math.min(innerBottom + 10, plotBottom - cardH - 4);
  const barX = cardX + 12;
  const barY = cardY + 17;
  const halfW = bar.px / 2;
  out.push('  <g class="scale-bar">');
  out.push(`    <rect x="${fmt(cardX)}" y="${fmt(cardY)}" width="${fmt(cardW)}" height="${cardH}" rx="6" fill="${COLORS.canvas}" stroke="${COLORS.border}" stroke-width="1"/>`);
  out.push(`    <text x="${fmt(barX)}" y="${fmt(cardY + 12)}" font-size="11" font-weight="600" fill="${COLORS.title}" ${FONT_ATTR}>${escapeXml(barLabel)}</text>`);
  out.push(`    <rect class="scale-seg" x="${fmt(barX)}" y="${fmt(barY)}" width="${fmt(halfW)}" height="6" fill="${COLORS.title}" stroke="${COLORS.title}" stroke-width="1"/>`);
  out.push(`    <rect class="scale-seg" x="${fmt(barX + halfW)}" y="${fmt(barY)}" width="${fmt(halfW)}" height="6" fill="${COLORS.canvas}" stroke="${COLORS.title}" stroke-width="1"/>`);
  out.push("  </g>");
  if (drawn.length === 0) {
    out.push('  <g class="empty-state">');
    out.push(`    <text x="${fmt(innerCx)}" y="${fmt(innerCy + 5)}" text-anchor="middle" font-size="14" fill="${COLORS.muted}" ${FONT_ATTR}>\u6682\u65E0\u53EF\u7ED8\u5236\u7684\u6709\u6548\u70B9\u4F4D</text>`);
    out.push("  </g>");
  }
  out.push(`  <text class="note" x="32" y="${height - 14}" font-size="11" fill="${COLORS.note}" ${FONT_ATTR}>${escapeXml(note)}</text>`);
  out.push("</svg>");
  return out.join("\n");
}

// src/report.js
import { basename as basename2 } from "node:path";
var SEVERITY_LABEL = { error: "\u963B\u65AD", warning: "\u63D0\u9192", info: "\u4FE1\u606F" };
var SEVERITY_CLASS = { error: "sev-error", warning: "sev-warning", info: "sev-info" };
var VERDICT_META = {
  ready: { label: "\u4F53\u68C0\u901A\u8FC7", tone: "ok", desc: "\u6765\u6E90\u5750\u6807\u7CFB\u5DF2\u786E\u5B9A\uFF0C\u5168\u90E8\u6709\u6548\u6837\u70B9\u53EF\u8FDB\u5165\u8F6C\u6362\u4E0E\u51FA\u56FE\u3002" },
  needs_confirmation: { label: "\u9700\u8981\u786E\u8BA4\u6765\u6E90\u5750\u6807\u7CFB", tone: "warn", desc: "\u6709\u6548\u6837\u70B9\u5DF2\u89E3\u6790\uFF0C\u4F46\u6765\u6E90\u5750\u6807\u7CFB\u5C1A\u672A\u786E\u8BA4\uFF1B\u5728\u786E\u8BA4\u4E4B\u524D\u4E0D\u5E94\u76F4\u63A5\u8F6C\u6362\u3002" },
  blocked: { label: "\u4F53\u68C0\u672A\u901A\u8FC7", tone: "bad", desc: "\u5B58\u5728\u963B\u65AD\u6027\u95EE\u9898\uFF08\u5982\u7F3A\u5C11\u7ECF\u7EAC\u5EA6\u5217\u3001\u6295\u5F71\u5750\u6807\u672A\u6362\u7B97\uFF09\uFF0C\u8BF7\u5148\u6309\u95EE\u9898\u6E05\u5355\u4FEE\u6B63\u3002" }
};
function verdictMeta(verdict, stats) {
  const key = VERDICT_META[verdict] ? verdict : "ready";
  if (key === "ready" && (stats?.errorRows ?? 0) > 0) {
    const n = stats.errorRows;
    return {
      label: `\u53EF\u8F6C\u6362 \xB7 \u53E6\u6709 ${n} \u884C\u5C06\u88AB\u5254\u9664`,
      tone: "ok",
      desc: `\u6765\u6E90\u5750\u6807\u7CFB\u5DF2\u786E\u5B9A\uFF0C\u6709\u6548\u6837\u70B9\u53EF\u8FDB\u5165\u8F6C\u6362\u4E0E\u51FA\u56FE\uFF1B\u6709 ${n} \u884C\u65E0\u6548\u5750\u6807\u4E0D\u4F1A\u8FDB\u5165\u7ED3\u679C\uFF08\u660E\u7EC6\u89C1\u95EE\u9898\u6E05\u5355\u4E0E excluded\uFF09\u3002`
    };
  }
  return VERDICT_META[key];
}
function sourceBasisText(manifest) {
  const resolution = manifest.crs?.resolution ?? "explicit";
  if (resolution === "per-row" || manifest.crs?.perRow === true) return "\u4F9D\u636E\uFF1A\u9010\u884C\u300C\u5750\u6807\u7CFB\u300D\u5217\uFF0C\u6309\u884C\u8F6C\u6362";
  if (resolution === "hint") return "\u4F9D\u636E\uFF1A\u8868\u5934/\u6587\u4EF6\u540D\u7EBF\u7D22\u63A8\u65AD\uFF08\u8BF7\u6838\u5BF9\uFF09";
  if (resolution === "geojson") return "\u4F9D\u636E\uFF1AGeoJSON \u58F0\u660E / RFC 7946 \u9ED8\u8BA4";
  if (resolution === "unknown") return "\u4F9D\u636E\uFF1A\u672A\u6807\u660E";
  return "\u4F9D\u636E\uFF1A\u7528\u6237\u663E\u5F0F\u6307\u5B9A\uFF08from\uFF09";
}
var OUTPUT_LABELS = {
  clean_csv: "\u6E05\u6D17\u540E\u8868\u683C\uFF08CSV\uFF09",
  clean_geojson: "\u6E05\u6D17\u540E\u77E2\u91CF\uFF08GeoJSON\uFF09",
  reproduce_py: "\u53EF\u590D\u73B0\u52A0\u8F7D\u811A\u672C\uFF08Python\uFF09",
  manifest: "\u5BA1\u8BA1\u6E05\u5355\uFF08manifest.json\uFF09",
  report_html: "\u4F53\u68C0\u62A5\u544A\uFF08HTML\uFF09",
  report_md: "\u4F53\u68C0\u62A5\u544A\uFF08Markdown\uFF09",
  map_svg: "\u70B9\u4F4D\u793A\u610F\u56FE\uFF08SVG\uFF09",
  hypotheses_geojson: "\u4E09\u5047\u8BBE\u5BF9\u7167\u56FE\u5C42\uFF08GeoJSON\uFF09"
};
function displayOutputPath(output) {
  if (output?.relativePath) return output.relativePath;
  if (typeof output?.path === "string" && output.path !== "") {
    if (/^[A-Za-z]:[\\/]/.test(output.path) || output.path.startsWith("/")) return basename2(output.path);
    return output.path;
  }
  return "";
}
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function crsLabel(crs) {
  return getCrsLabel(crs);
}
function formatBytes(bytes) {
  if (typeof bytes !== "number" || !Number.isFinite(bytes)) return "\u2014";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
function formatNum(value, maxDigits = 1) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "\u2014";
  return value.toLocaleString("en-US", { maximumFractionDigits: maxDigits });
}
function formatTimestamp(raw) {
  const s = String(raw ?? "");
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?Z$/.exec(s);
  if (m) return `${m[1]} ${m[2]} UTC`;
  return s;
}
function issueRowsText(issue) {
  const parts = [];
  if (issue.row !== void 0 && issue.row !== null) parts.push(`\u7B2C ${issue.row} \u884C`);
  if (Array.isArray(issue.rows) && issue.rows.length > 0) parts.push(issue.rows.slice(0, 8).map((r) => `\u7B2C ${r} \u884C`).join("\u3001") + (issue.rows.length > 8 ? " \u7B49" : ""));
  return parts.join("\uFF1B") || "\u2014";
}
function renderIssueTable(issues, maxRows = 120, meta = {}) {
  const total = typeof meta.total === "number" ? meta.total : issues.length;
  const truncated = meta.truncated === true || total > issues.length;
  if (!Array.isArray(issues) || issues.length === 0) {
    if (total > 0) return `<p class="empty">\u5171 ${total} \u6761\u95EE\u9898\uFF08\u95EE\u9898\u6E05\u5355\u5DF2\u622A\u65AD\uFF0C\u672A\u968F\u62A5\u544A\u4FDD\u5B58\uFF09\uFF1B\u8BF7\u7528 CLI \u52A0 --json \u91CD\u65B0\u8FD0\u884C\u4F53\u68C0\u67E5\u770B\u660E\u7EC6\u3002</p>`;
    return '<p class="empty-ok"><span class="ok-dot" aria-hidden="true"></span>\u672A\u53D1\u73B0\u4EFB\u4F55\u95EE\u9898\u3002</p>';
  }
  const shown = issues.slice(0, maxRows);
  const rows = shown.map((issue) => {
    const sev = issue.severity ?? "info";
    const cls = sev === "error" || sev === "warning" || sev === "info" ? `row-${sev}` : "row-info";
    return `<tr class="${cls}">
        <td><span class="badge ${SEVERITY_CLASS[sev] ?? "sev-info"}">${escapeHtml(SEVERITY_LABEL[sev] ?? sev)}</span></td>
        <td><code class="code-pill">${escapeHtml(issue.code)}</code></td>
        <td class="rows">${escapeHtml(issueRowsText(issue))}</td>
        <td class="msg">${escapeHtml(issue.message)}</td>
      </tr>`;
  }).join("\n");
  const sevCounts = { error: 0, warning: 0, info: 0 };
  for (const issue of shown) {
    const s = issue.severity ?? "info";
    if (s in sevCounts) sevCounts[s] += 1;
  }
  const distinctLevels = Object.values(sevCounts).filter((n) => n > 0).length;
  const filterWrapStart = distinctLevels >= 2 ? `<div class="issue-filter">
    <input type="radio" id="gd-f-all" name="gd-sev" checked><label for="gd-f-all">\u5168\u90E8 (${shown.length})</label>
    <input type="radio" id="gd-f-error" name="gd-sev"><label for="gd-f-error">\u963B\u65AD (${sevCounts.error})</label>
    <input type="radio" id="gd-f-warning" name="gd-sev"><label for="gd-f-warning">\u63D0\u9192 (${sevCounts.warning})</label>
    <input type="radio" id="gd-f-info" name="gd-sev"><label for="gd-f-info">\u4FE1\u606F (${sevCounts.info})</label>
    <div class="table-wrap"><table>` : `<div class="table-wrap"><table>`;
  const filterWrapEnd = distinctLevels >= 2 ? `</tbody></table></div></div>` : `</tbody></table></div>`;
  let more = "";
  if (issues.length > maxRows) {
    const tail = truncated ? "\u95EE\u9898\u6E05\u5355\u5728\u751F\u6210\u65F6\u5DF2\u622A\u65AD\uFF0C\u5B8C\u6574\u5217\u8868\u8BF7\u7528 CLI \u52A0 --json \u91CD\u65B0\u8FD0\u884C\u4F53\u68C0\u3002" : "\u5B8C\u6574\u5217\u8868\u89C1 manifest.json\u3002";
    more = `<p class="note">\u4EC5\u663E\u793A\u524D ${maxRows} \u6761\uFF0C\u5171 ${total} \u6761\uFF1B${tail}</p>`;
  } else if (truncated) {
    more = `<p class="note">\u5171 ${total} \u6761\u95EE\u9898\uFF1B\u672C\u62A5\u544A\u4E0E manifest.json \u4EC5\u4FDD\u7559\u524D ${issues.length} \u6761\uFF0C\u5B8C\u6574\u5217\u8868\u8BF7\u7528 CLI \u52A0 --json \u91CD\u65B0\u8FD0\u884C\u4F53\u68C0\u3002</p>`;
  }
  return `${filterWrapStart}
    <thead><tr><th>\u7EA7\u522B</th><th>\u4EE3\u7801</th><th>\u4F4D\u7F6E</th><th>\u8BF4\u660E</th></tr></thead>
    <tbody>
${rows}
    ${filterWrapEnd}${more}`;
}
function renderScienceAudit(audit) {
  if (!audit || typeof audit !== "object") return "";
  const { distortion, pattern, leakage } = audit;
  const riskBadge = {
    high: '<span class="badge sev-error">\u9AD8\u98CE\u9669</span>',
    medium: '<span class="badge sev-warning">\u4E2D\u98CE\u9669</span>',
    low: '<span class="badge sev-info">\u4F4E\u98CE\u9669</span>',
    unknown: '<span class="badge sev-info">\u6837\u672C\u4E0D\u8DB3</span>'
  };
  const patLabel = {
    clustered: "\u663E\u8457\u7A7A\u95F4\u805A\u96C6",
    dispersed: "\u503E\u5411\u5747\u5300\u5206\u5E03",
    random: "\u8FD1\u4F3C\u968F\u673A\u5206\u5E03",
    insufficient_points: "\u6837\u672C\u4E0D\u8DB3"
  };
  const rec = distortion?.recommendedProjection;
  const hasPattern = pattern?.clarkEvansR !== null && pattern?.clarkEvansR !== void 0;
  const patternMetaParts = [];
  if (hasPattern) {
    patternMetaParts.push(patLabel[pattern?.classification] ?? "\u2014");
    if (pattern?.zScore !== null && pattern?.zScore !== void 0) patternMetaParts.push(`z = ${pattern.zScore}`);
    if (pattern?.hullAreaKm2 !== null && pattern?.hullAreaKm2 !== void 0) patternMetaParts.push(`\u51F8\u5305\u9762\u79EF ${formatNum(pattern.hullAreaKm2, 1)} km\xB2`);
    if (pattern?.sampled && pattern?.sampledPoints) patternMetaParts.push(`\u62BD\u6837 ${formatNum(pattern.sampledPoints, 0)} \u70B9`);
  }
  const patternDetail = hasPattern ? patternMetaParts.join(" \xB7 ") : pattern?.summary ?? "\u6837\u672C\u4E0D\u8DB3\uFF0C\u8DF3\u8FC7\u7A7A\u95F4\u683C\u5C40\u68C0\u9A8C\u3002";
  const distPct = distortion?.webMercatorAreaDistortionPct ?? 0;
  const lenPct = distortion?.webMercatorLengthDistortionPct ?? 0;
  return `<section>
        <div class="sec-head">
          <h2>\u7A7A\u95F4\u79D1\u5B66\u5BA1\u8BA1</h2>
          <span class="sec-kicker">\u5EFA\u6A21\u524D\u786E\u5B9A\u6027\u68C0\u67E5</span>
        </div>
        <div class="audit-grid" aria-label="\u7A7A\u95F4\u79D1\u5B66\u5BA1\u8BA1">
          <div class="audit-card">
            <div class="k">\u6295\u5F71\u7578\u53D8\u4E0E\u63A8\u8350\u6295\u5F71</div>
            <div class="audit-v">${escapeHtml(rec?.epsg ?? "\u2014")}</div>
            <div class="audit-chips">
              <span class="mini-chip mini-warn">\u58A8\u5361\u6258\u9762\u79EF +${escapeHtml(String(distPct))}%</span>
              <span class="mini-chip">\u957F\u5EA6 +${escapeHtml(String(lenPct))}%</span>
              <span class="mini-chip">\u4E2D\u5FC3 ${escapeHtml(String(distortion?.centroidLat ?? "\u2014"))}\xB0N</span>
            </div>
            <div class="s">${escapeHtml(rec?.reason ?? "")}</div>
          </div>
          <div class="audit-card">
            <div class="k">\u7A7A\u95F4\u62BD\u6837\u683C\u5C40\uFF08Clark-Evans\uFF09</div>
            <div class="audit-v">${hasPattern ? `R = ${escapeHtml(String(pattern.clarkEvansR))}` : "\u2014"}</div>
            ${hasPattern ? `<div class="audit-chips"><span class="mini-chip">${escapeHtml(patLabel[pattern?.classification] ?? "\u2014")}</span>${pattern?.zScore !== null && pattern?.zScore !== void 0 ? `<span class="mini-chip">z = ${escapeHtml(String(pattern.zScore))}</span>` : ""}</div>` : ""}
            <div class="s">${escapeHtml(hasPattern ? pattern?.hullAreaKm2 !== null && pattern?.hullAreaKm2 !== void 0 ? `\u51F8\u5305\u9762\u79EF ${formatNum(pattern.hullAreaKm2, 1)}\xA0km\xB2${pattern?.observedMeanNnKm !== null && pattern?.observedMeanNnKm !== void 0 ? ` \xB7 \u6700\u8FD1\u90BB\u5747\u503C ${formatNum(pattern.observedMeanNnKm, 2)}\xA0km` : ""}${pattern?.sampled && pattern?.sampledPoints ? `\uFF08\u62BD\u6837 ${formatNum(pattern.sampledPoints, 0)} \u70B9\uFF09` : ""}` : patternDetail : patternDetail)}</div>
          </div>
          <div class="audit-card">
            <div class="k">GeoAI \u7A7A\u95F4\u6570\u636E\u6CC4\u9732</div>
            <div class="audit-v audit-v-row">${riskBadge[leakage?.riskLevel] ?? ""} ${leakage?.recommendedBlockKm ? `<span class="audit-block-sz">\u63A8\u8350\u5757 ${escapeHtml(String(leakage.recommendedBlockKm))} km</span>` : ""}</div>
            <div class="s">${escapeHtml(leakage?.summary ?? "")}</div>
          </div>
        </div>
      </section>`;
}
function renderHypotheses(manifest) {
  const hypotheses = manifest.assessment?.hypotheses ?? [];
  const question = manifest.assessment?.questionForUser ?? null;
  if (!question && hypotheses.length === 0) return "";
  const rows = hypotheses.map(
    (h) => `<tr><td><strong>${escapeHtml(crsLabel(h.from))}</strong></td><td class="num">${h.meanShiftMeters.toFixed(1)} m</td><td class="num">${h.maxShiftMeters.toFixed(1)} m</td><td>${escapeHtml(h.note)}</td></tr>`
  ).join("\n");
  return `<section class="panel warn-panel">
    <h2>\u6765\u6E90\u5750\u6807\u7CFB\u5F85\u786E\u8BA4</h2>
    ${question ? `<p class="question">${escapeHtml(question)}</p>` : ""}
    ${hypotheses.length > 0 ? `<div class="table-wrap"><table>
      <thead><tr><th>\u5047\u8BBE\u6765\u6E90</th><th>\u82E5\u6309\u6B64\u5047\u8BBE\u8F6C\u6362\u4E3A WGS84 \u7684\u5E73\u5747\u4F4D\u79FB</th><th>\u6700\u5927\u4F4D\u79FB</th><th>\u5178\u578B\u6765\u6E90</th></tr></thead>
      <tbody>
${rows}
      </tbody>
    </table></div>` : ""}
  </section>`;
}
var STYLES = `
:root {
  color-scheme: light;
  --bg: #f1f5f9;
  --surface: #ffffff;
  --subtle: #f8fafc;
  --border: #e2e8f0;
  --border-strong: #cbd5e1;
  --ink: #0f172a;
  --ink-2: #334155;
  --muted: #64748b;
  --accent: #1d4ed8;
  --accent-soft: #eff6ff;
  --ok-bg: #ecfdf5;
  --ok-border: #a7f3d0;
  --ok-ink: #065f46;
  --warn-bg: #fffbeb;
  --warn-border: #fde68a;
  --warn-ink: #92400e;
  --bad-bg: #fef2f2;
  --bad-border: #fecaca;
  --bad-ink: #991b1b;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: radial-gradient(circle at 12% 0%, #e0ecff 0%, var(--bg) 42%);
  color: var(--ink);
  font-family: system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif;
  font-size: 14.5px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
.page { max-width: 1080px; margin: 28px auto 48px; padding: 0 20px; }
.sheet {
  background: var(--surface);
  border: 1px solid #d8e1ee;
  border-top: 4px solid var(--accent);
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.07), 0 2px 8px rgba(15, 23, 42, 0.03);
  overflow: hidden;
}
.hero {
  padding: 28px 34px 24px;
  background: linear-gradient(135deg, #f0f6ff 0%, #ffffff 58%);
  border-bottom: 1px solid var(--border);
}
.brand-row { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.logo-dot {
  width: 11px; height: 11px; border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #60a5fa, var(--accent) 72%);
  box-shadow: 0 0 0 4px rgba(29, 78, 216, 0.14);
}
.brand { font-weight: 800; letter-spacing: 0.015em; font-size: 15.5px; color: var(--ink); }
.brand-sub { color: var(--muted); font-size: 12.5px; }
.version {
  margin-left: auto; font-size: 11.5px; font-weight: 600; color: var(--accent);
  border: 1px solid #bfdbfe; border-radius: 999px; padding: 2px 10px; background: #eff6ff;
}
h1 { font-size: 25px; line-height: 1.28; margin: 0 0 10px; letter-spacing: -0.015em; }
h2 { font-size: 16.5px; margin: 0; letter-spacing: -0.005em; color: var(--ink); }
.sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.sec-kicker { font-size: 12px; color: var(--muted); background: var(--subtle); border: 1px solid var(--border); border-radius: 999px; padding: 1px 10px; }
.meta-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 16px; }
.meta-chip {
  font-size: 12px; color: var(--ink-2); background: rgba(255, 255, 255, 0.85);
  border: 1px solid var(--border); border-radius: 6px; padding: 2px 8px;
}
.verdict {
  display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: baseline;
  padding: 12px 16px; border-radius: 10px; font-size: 13.5px;
  border: 1px solid transparent; border-left-width: 4px;
}
.verdict strong { font-size: 14.5px; }
.verdict-ok { background: var(--ok-bg); border-color: var(--ok-border); border-left-color: #10b981; color: var(--ok-ink); }
.verdict-warn { background: var(--warn-bg); border-color: var(--warn-border); border-left-color: #f59e0b; color: var(--warn-ink); }
.verdict-bad { background: var(--bad-bg); border-color: var(--bad-border); border-left-color: #ef4444; color: var(--bad-ink); }
.content { padding: 24px 34px 34px; }
.cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: stretch; }
.card {
  display: flex; flex-direction: column;
  border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px;
  background: var(--subtle); transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.card:hover { border-color: var(--border-strong); box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04); }
.card .k { font-size: 12px; color: var(--muted); margin-bottom: 5px; font-weight: 500; }
.card .v { font-size: 23px; font-weight: 750; letter-spacing: -0.025em; line-height: 1.2; font-variant-numeric: tabular-nums; }
.card .v-crs { font-size: 16.5px; font-weight: 700; line-height: 1.35; letter-spacing: -0.01em; }
.card .s { font-size: 12px; color: var(--muted); margin-top: 6px; }
.card-bad .v { color: #b91c1c; }
.crs-pills { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.crs-pill {
  display: inline-block; font-size: 11px; line-height: 1.4; color: var(--ink-2);
  background: #ffffff; border: 1px solid var(--border); border-radius: 6px; padding: 1px 6px;
}
.audit-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: stretch; }
.audit-card {
  display: flex; flex-direction: column;
  border: 1px solid var(--border); border-radius: 12px; padding: 15px 16px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
}
.audit-card .k { font-size: 12px; color: var(--muted); margin-bottom: 6px; font-weight: 500; }
.audit-v { font-size: 18px; font-weight: 750; color: var(--ink); line-height: 1.25; font-variant-numeric: tabular-nums; }
.audit-v-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.audit-block-sz { font-size: 14px; font-weight: 650; color: var(--ink-2); }
.audit-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
.mini-chip {
  font-size: 11px; font-weight: 600; color: var(--ink-2); background: #f1f5f9;
  border: 1px solid var(--border); border-radius: 999px; padding: 1px 8px;
}
.mini-warn { background: #fef3c7; border-color: #fde68a; color: #92400e; }
.audit-card .s { font-size: 12px; color: var(--muted); margin-top: 8px; line-height: 1.55; }
section { margin-top: 28px; }
.panel { border: 1px solid var(--border); border-radius: 14px; padding: 18px 20px; background: var(--surface); }
.warn-panel { background: var(--warn-bg); border-color: var(--warn-border); border-left: 4px solid #f59e0b; }
.warn-panel h2 { color: var(--warn-ink); margin-bottom: 8px; }
.question { font-weight: 600; margin: 0 0 12px; color: #78350f; }
.table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
table { width: 100%; border-collapse: collapse; font-size: 13px; background: #fff; }
th {
  text-align: left; font-weight: 650; color: var(--ink-2); background: var(--subtle);
  padding: 9px 12px; border-bottom: 1px solid var(--border-strong); white-space: nowrap; font-size: 12px;
}
td { padding: 9px 12px; border-bottom: 1px solid #eef2f7; vertical-align: top; }
tbody tr:hover { background: #f8fafc; }
tr:last-child td { border-bottom: none; }
tr.row-error td:first-child { box-shadow: inset 3px 0 0 #ef4444; }
tr.row-warning td:first-child { box-shadow: inset 3px 0 0 #f59e0b; }
tr.row-info td:first-child { box-shadow: inset 3px 0 0 #0ea5e9; }
td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
td.rows { color: var(--ink-2); min-width: 170px; max-width: 280px; }
td.msg { color: var(--ink); line-height: 1.55; }
code { font-family: ui-monospace, "Cascadia Mono", Consolas, "Liberation Mono", monospace; font-size: 12px; background: #f1f5f9; border-radius: 6px; padding: 1px 6px; }
.code-pill { border: 1px solid var(--border); color: #1e293b; white-space: nowrap; }
.badge { display: inline-block; font-size: 11.5px; font-weight: 650; border-radius: 999px; padding: 1px 9px; white-space: nowrap; }
.sev-error { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
.sev-warning { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
.sev-info { background: #e0f2fe; color: #075985; border: 1px solid #bae6fd; }
.note { color: var(--muted); font-size: 12px; margin: 8px 0 0; }
.empty { color: var(--muted); margin: 0; }
.empty-ok {
  display: inline-flex; align-items: center; gap: 8px; margin: 0; padding: 7px 14px;
  border-radius: 999px; background: var(--ok-bg); border: 1px solid var(--ok-border);
  color: var(--ok-ink); font-size: 13px; font-weight: 500;
}
.ok-dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; }
.map-frame {
  border: 1px solid var(--border); border-radius: 14px; background: #ffffff;
  padding: 12px; overflow: hidden; box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.03);
}
.map-frame svg { display: block; width: 100%; height: auto; }
.method {
  white-space: pre-wrap; word-break: break-word; background: var(--accent-soft);
  border: 1px solid #dbeafe; border-left: 4px solid var(--accent); border-radius: 10px;
  padding: 14px 18px; margin: 0; font-family: inherit; font-size: 13.5px; line-height: 1.72; color: #1e293b;
}
ul.outputs { list-style: none; margin: 0; padding: 0; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
ul.outputs li {
  display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline;
  padding: 10px 14px; border-bottom: 1px solid #eef2f7; font-size: 13px; background: #fff;
}
ul.outputs li:hover { background: var(--subtle); }
ul.outputs li:last-child { border-bottom: none; }
.out-kind { font-weight: 650; min-width: 180px; color: var(--ink); }
.out-path { font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; font-size: 12px; color: var(--ink-2); word-break: break-all; }
.out-meta { color: var(--muted); font-size: 11.5px; margin-left: auto; white-space: nowrap; font-variant-numeric: tabular-nums; }
.compliance { background: var(--subtle); border: 1px dashed var(--border-strong); border-radius: 12px; padding: 16px 20px; font-size: 12.5px; color: var(--ink-2); }
.compliance h2 { font-size: 14px; margin-bottom: 8px; }
.compliance ul { margin: 0; padding-left: 18px; }
.compliance li { margin: 5px 0; }
.issue-filter input[type="radio"] { position: absolute; opacity: 0; pointer-events: none; }
.issue-filter label {
  display: inline-block; font-size: 12px; font-weight: 600; padding: 4px 13px;
  margin: 0 6px 10px 0; border-radius: 999px; border: 1px solid var(--border-strong);
  color: var(--ink-2); background: #fff; cursor: pointer; user-select: none;
  transition: all 0.12s ease;
}
.issue-filter label:hover { border-color: #93c5fd; color: var(--accent); }
.issue-filter input:checked + label { background: var(--accent); border-color: var(--accent); color: #fff; box-shadow: 0 2px 6px rgba(29, 78, 216, 0.25); }
#gd-f-error:checked ~ .table-wrap tbody tr:not(.row-error),
#gd-f-warning:checked ~ .table-wrap tbody tr:not(.row-warning),
#gd-f-info:checked ~ .table-wrap tbody tr:not(.row-info) { display: none; }
details.repro { border: 1px solid var(--border); border-radius: 12px; padding: 12px 16px; background: var(--subtle); }
details.repro summary { cursor: pointer; font-weight: 650; font-size: 13.5px; color: var(--ink); list-style-position: inside; }
details.repro[open] summary { margin-bottom: 6px; }
details.repro pre {
  margin: 10px 0 0; overflow-x: auto; font-size: 12px; line-height: 1.55;
  background: #0f172a; color: #e2e8f0; padding: 14px 16px; border-radius: 8px;
}
footer { margin-top: 22px; text-align: center; color: #94a3b8; font-size: 12px; }
@media (max-width: 780px) { .cards, .audit-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) {
  .hero, .content { padding-left: 18px; padding-right: 18px; }
  .cards, .audit-grid { grid-template-columns: 1fr; }
  h1 { font-size: 21px; }
  .brand-row { flex-wrap: wrap; }
  .version { margin-left: 0; }
}
@media print {
  body { background: #fff; }
  .page { max-width: none; margin: 0; padding: 0; }
  .sheet { box-shadow: none; border: none; border-top: 3px solid var(--accent); }
  section { break-inside: avoid; }
}
`;
function renderReportHtml(manifest, mapPoints, options = {}) {
  const stats = manifest.stats ?? {};
  const verdict = verdictMeta(manifest.assessment?.verdict, stats);
  const shift = manifest.shift ?? { meanMeters: 0, maxMeters: 0, convertedRows: 0 };
  const sources = (manifest.crs?.sources ?? []).filter((s) => s.crs !== "unknown");
  const crsHeadline = sources.length === 0 ? `\u672A\u6807\u660E \u2192 ${crsLabel(manifest.params?.to)}` : sources.length === 1 ? `${crsLabel(sources[0].crs)} \u2192 ${crsLabel(manifest.params?.to)}` : `${sources.length} \u79CD\u6765\u6E90 \u2192 ${crsLabel(manifest.params?.to)}`;
  const sourcePills = sources.length > 0 ? `<div class="crs-pills">${sources.map((s) => `<span class="crs-pill">${escapeHtml(`${crsLabel(s.crs)} \xD7${s.count}`)}</span>`).join("")}</div>` : "";
  const issues = manifest.assessment?.issues ?? [];
  const issuesTruncated = manifest.assessment?.issuesTruncated === true;
  const totalIssues = typeof manifest.assessment?.issueTotal === "number" ? manifest.assessment.issueTotal : issues.length;
  const svg = options.svg ?? "";
  const fixes = manifest.fixes ?? {};
  const fixedParts = [];
  if (fixes.swappedFixed) fixedParts.push("\u7ECF/\u7EAC\u5217\u53CD\u5E8F 1 \u5904");
  if (fixes.dmsNormalized > 0) fixedParts.push(`\u5EA6\u5206\u79D2\u5F52\u4E00\u5316 ${fixes.dmsNormalized} \u6761`);
  if (fixedParts.length === 0 && fixes.lowPrecisionRows > 0) fixedParts.push(`\u53E6\u6709\u4F4E\u7CBE\u5EA6\u63D0\u9192 ${fixes.lowPrecisionRows} \u6761`);
  const outputItems = (manifest.outputs ?? []).map(
    (o) => {
      const metaText = o.kind === "report_html" && o.bytes === null ? "\u672C\u62A5\u544A\u6587\u4EF6" : `${formatBytes(o.bytes)}${o.sha256 ? ` \xB7 sha256 ${escapeHtml(String(o.sha256).slice(0, 10))}\u2026` : ""}`;
      return `<li><span class="out-kind">${escapeHtml(OUTPUT_LABELS[o.kind] ?? o.kind)}</span><span class="out-path">${escapeHtml(displayOutputPath(o))}</span><span class="out-meta">${metaText}</span></li>`;
    }
  ).join("\n");
  const complianceItems = (manifest.compliance ?? []).map((c2) => `<li>${escapeHtml(c2)}</li>`).join("\n");
  const hypothesesBlock = renderHypotheses(manifest);
  const scienceBlock = renderScienceAudit(manifest.scienceAudit);
  const reproBlock = options.reproduceScript ? `<section>
        <details class="repro">
          <summary>\u53EF\u590D\u73B0\u6838\u9A8C\u4E0E Python \u52A0\u8F7D\u811A\u624B\u67B6\uFF08reproduce.py \xB7 geodoctor verify\uFF09</summary>
          <p class="note">\u5BA1\u7A3F\u4EBA\u6216\u534F\u4F5C\u8005\u53EF\u5728\u8F93\u51FA\u76EE\u5F55\u8FD0\u884C <code>geodoctor verify manifest.json</code> \u6216 <code>python reproduce.py</code> \u6821\u9A8C SHA-256 \u5E76\u4EE5\u663E\u5F0F CRS \u52A0\u8F7D\u6570\u636E\u3002</p>
          <pre>${escapeHtml(options.reproduceScript)}</pre>
        </details>
      </section>` : "";
  const title = manifest.params?.title ?? manifest.input?.name ?? "GeoDoctor \u62A5\u544A";
  const rawGenAt = manifest.generatedAt ?? "";
  const displayGenAt = formatTimestamp(rawGenAt);
  const hasErrors = (stats.errorRows ?? 0) > 0;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GeoDoctor \u4F53\u68C0\u62A5\u544A \xB7 ${escapeHtml(manifest.input?.name ?? "")}</title>
<style>${STYLES}</style>
</head>
<body>
<div class="page">
  <div class="sheet">
    <header class="hero">
      <div class="brand-row">
        <span class="logo-dot" aria-hidden="true"></span>
        <span class="brand">GeoDoctor</span>
        <span class="brand-sub">\u7ECF\u7EAC\u4F53\u68C0\u5B98 \xB7 \u79D1\u7814\u5750\u6807\u4F53\u68C0\u4E0E\u7EA0\u504F</span>
        <span class="version">v${escapeHtml(manifest.version ?? "")}</span>
      </div>
      <h1>${escapeHtml(title)}</h1>
      <div class="meta-chips">
        <span class="meta-chip">${escapeHtml(manifest.input?.name ?? "")}</span>
        <span class="meta-chip">${escapeHtml(String(manifest.input?.format ?? "").toUpperCase())}</span>
        <span class="meta-chip">${escapeHtml(String(manifest.input?.rows ?? stats.totalRows ?? 0))} \u6761\u8BB0\u5F55</span>
        ${rawGenAt ? `<span class="meta-chip" title="${escapeHtml(rawGenAt)}">${escapeHtml(displayGenAt)}</span>` : ""}
      </div>
      <div class="verdict verdict-${verdict.tone}"><strong>${verdict.label}</strong><span>${verdict.desc}</span></div>
    </header>
    <div class="content">
      <div class="cards" aria-label="\u6982\u89C8">
        <div class="card"><div class="k">\u6709\u6548\u6837\u70B9</div><div class="v">${escapeHtml(String(stats.validRows ?? 0))}</div><div class="s">\u5171 ${escapeHtml(String(stats.totalRows ?? 0))} \u6761\u8BB0\u5F55</div></div>
        <div class="card${hasErrors ? " card-bad" : ""}"><div class="k">\u5254\u9664 / \u65E0\u6548\u884C</div><div class="v">${escapeHtml(String(stats.errorRows ?? 0))}</div><div class="s">${hasErrors ? "\u660E\u7EC6\u89C1\u4E0B\u65B9\u95EE\u9898\u6E05\u5355" : "\u5168\u90E8\u8BB0\u5F55\u5750\u6807\u6709\u6548"}</div></div>
        <div class="card"><div class="k">\u95EE\u9898\u63D0\u793A</div><div class="v">${escapeHtml(String(totalIssues))}</div><div class="s">${totalIssues === 0 ? "\u672A\u53D1\u73B0\u95EE\u9898" : "\u963B\u65AD\u9879\u7F6E\u9876\u663E\u793A"}</div></div>
        <div class="card"><div class="k">\u81EA\u52A8\u4FEE\u6B63</div><div class="v">${escapeHtml(String((stats.dmsNormalized ?? 0) + (stats.swappedFixed ? 1 : 0)))}</div><div class="s">${escapeHtml(fixedParts.join("\uFF0C") || "\u65E0\u9700\u4FEE\u6B63")}</div></div>
        <div class="card"><div class="k">\u8F6C\u6362\u4F4D\u79FB</div><div class="v">${shift.meanMeters > 0 ? `${shift.meanMeters.toFixed(1)} m` : "0 m"}</div><div class="s">\u5E73\u5747\u4F4D\u79FB \xB7 \u6700\u5927 ${shift.maxMeters.toFixed(1)} m</div></div>
        <div class="card"><div class="k">\u6765\u6E90 \u2192 \u76EE\u6807\u5750\u6807\u7CFB</div><div class="v-crs">${escapeHtml(crsHeadline)}</div>${sourcePills}<div class="s">${escapeHtml(sourceBasisText(manifest))}</div></div>
      </div>

      ${hypothesesBlock}

      <section>
        <div class="sec-head">
          <h2>\u6837\u70B9\u793A\u610F</h2>
          <span class="sec-kicker">\u4EC5\u542B\u70B9\u4F4D\u4E0E\u7ECF\u7EAC\u7F51 \xB7 \u4E0D\u542B\u884C\u653F\u754C\u7EBF</span>
        </div>
        <div class="map-frame">${svg || '<p class="empty">\u672A\u751F\u6210\u5730\u56FE\u3002</p>'}</div>
      </section>

      ${scienceBlock}

      <section>
        <div class="sec-head">
          <h2>\u95EE\u9898\u6E05\u5355\uFF08${totalIssues}\uFF09</h2>
          ${issues.length > 0 ? '<span class="sec-kicker">\u70B9\u51FB\u7EA7\u522B\u80F6\u56CA\u7B5B\u9009</span>' : ""}
        </div>
        ${renderIssueTable(issues, 120, { total: totalIssues, truncated: issuesTruncated })}
      </section>

      <section>
        <div class="sec-head">
          <h2>\u6570\u636E\u9884\u5904\u7406\u8BF4\u660E</h2>
          <span class="sec-kicker">\u53EF\u76F4\u63A5\u7C98\u8D34\u81F3\u8BBA\u6587\u65B9\u6CD5 / \u9644\u5F55</span>
        </div>
        <pre class="method">${escapeHtml(manifest.methodText ?? "")}</pre>
      </section>

      ${reproBlock}

      ${outputItems ? `<section>
        <div class="sec-head">
          <h2>\u8F93\u51FA\u6587\u4EF6</h2>
          <span class="sec-kicker">SHA-256 \u5B8C\u6574\u6027\u6821\u9A8C</span>
        </div>
        <ul class="outputs">
${outputItems}
        </ul>
      </section>` : ""}

      <section class="compliance">
        <h2>\u5408\u89C4\u4E0E\u9690\u79C1</h2>
        <ul>
${complianceItems}
        </ul>
      </section>
    </div>
  </div>
  <footer>GeoDoctor \xB7 \u7ECF\u7EAC\u4F53\u68C0\u5B98 \xB7 \u672C\u5730\u79BB\u7EBF\u5904\u7406\uFF0C\u672A\u4E0A\u4F20\u4EFB\u4F55\u6570\u636E \xB7 \u539F\u59CB\u6587\u4EF6\u672A\u88AB\u4FEE\u6539</footer>
</div>
</body>
</html>
`;
}
function renderReportMarkdown(manifest) {
  const stats = manifest.stats ?? {};
  const verdict = verdictMeta(manifest.assessment?.verdict, stats);
  const shift = manifest.shift ?? { meanMeters: 0, maxMeters: 0, convertedRows: 0 };
  const sources = (manifest.crs?.sources ?? []).filter((s) => s.crs !== "unknown");
  const sourceText = sources.length > 0 ? sources.map((s) => `${crsLabel(s.crs)} \xD7${s.count}`).join("\uFF0C") : "\u672A\u6807\u660E";
  const issues = manifest.assessment?.issues ?? [];
  const lines = [];
  lines.push(`# GeoDoctor \u4F53\u68C0\u62A5\u544A \xB7 ${manifest.params?.title ?? manifest.input?.name ?? ""}`);
  lines.push("");
  lines.push(`- \u8F93\u5165\u6587\u4EF6\uFF1A\`${manifest.input?.name ?? ""}\`\uFF08${String(manifest.input?.format ?? "").toUpperCase()}\uFF0C${manifest.input?.rows ?? stats.totalRows ?? 0} \u6761\u8BB0\u5F55\uFF09`);
  lines.push(`- \u7ED3\u8BBA\uFF1A**${verdict.label}** \u2014 ${verdict.desc}`);
  lines.push(`- \u751F\u6210\u65F6\u95F4\uFF1A${manifest.generatedAt ?? ""}`);
  lines.push(`- \u5DE5\u5177\u7248\u672C\uFF1AGeoDoctor ${manifest.version ?? ""}`);
  lines.push("");
  lines.push("## \u6982\u89C8");
  lines.push("");
  lines.push("| \u6307\u6807 | \u6570\u503C |");
  lines.push("| --- | --- |");
  lines.push(`| \u6709\u6548\u6837\u70B9 | ${stats.validRows ?? 0} / ${stats.totalRows ?? 0} |`);
  lines.push(`| \u5254\u9664 / \u65E0\u6548\u884C | ${stats.errorRows ?? 0} |`);
  lines.push(`| \u5EA6\u5206\u79D2\u5F52\u4E00\u5316 | ${stats.dmsNormalized ?? 0} |`);
  lines.push(`| \u7ECF/\u7EAC\u5217\u53CD\u5E8F\u4FEE\u6B63 | ${stats.swappedFixed ? "\u662F" : "\u5426"} |`);
  lines.push(`| \u4F4E\u7CBE\u5EA6\u63D0\u9192 | ${stats.lowPrecisionRows ?? 0} |`);
  lines.push(`| \u91CD\u590D\u5750\u6807\u7EC4 | ${stats.duplicateGroups ?? 0} |`);
  lines.push(`| \u6765\u6E90\u5750\u6807\u7CFB | ${sourceText} \u2192 ${crsLabel(manifest.params?.to)} |`);
  lines.push(`| \u8F6C\u6362\u4F4D\u79FB | \u5747\u503C ${shift.meanMeters.toFixed(1)} m\uFF0C\u6700\u5927 ${shift.maxMeters.toFixed(1)} m |`);
  lines.push("");
  if (issues.length > 0) {
    const mdIssueTotal = typeof manifest.assessment?.issueTotal === "number" ? manifest.assessment.issueTotal : issues.length;
    const mdTruncated = manifest.assessment?.issuesTruncated === true;
    lines.push(`## \u95EE\u9898\u6E05\u5355\uFF08${mdIssueTotal}\uFF09`);
    lines.push("");
    lines.push("| \u7EA7\u522B | \u4EE3\u7801 | \u4F4D\u7F6E | \u8BF4\u660E |");
    lines.push("| --- | --- | --- | --- |");
    for (const issue of issues.slice(0, 80)) {
      lines.push(`| ${SEVERITY_LABEL[issue.severity] ?? issue.severity} | \`${issue.code}\` | ${issueRowsText(issue)} | ${String(issue.message).replace(/\|/g, "\\|")} |`);
    }
    if (issues.length > 80 || mdTruncated) {
      const tail = mdTruncated ? "\uFF08\u95EE\u9898\u6E05\u5355\u5728\u751F\u6210\u65F6\u5DF2\u622A\u65AD\uFF0C\u5B8C\u6574\u5217\u8868\u8BF7\u7528 CLI \u52A0 --json \u91CD\u65B0\u8FD0\u884C\u4F53\u68C0\uFF09" : "";
      lines.push("", `> \u4EC5\u5217\u51FA\u524D ${Math.min(80, issues.length)} \u6761\uFF0C\u5171 ${mdIssueTotal} \u6761\u3002${tail}`);
    }
    lines.push("");
  }
  if (Array.isArray(manifest.excluded) && manifest.excluded.length > 0) {
    lines.push(`## \u88AB\u5254\u9664\u7684\u884C\uFF08${manifest.excluded.length}\uFF09`);
    lines.push("");
    for (const ex of manifest.excluded.slice(0, 50)) lines.push(`- \u7B2C ${ex.row} \u884C\uFF1A${ex.codes.join("\u3001")}`);
    lines.push("");
  }
  lines.push("## \u6570\u636E\u9884\u5904\u7406\u8BF4\u660E");
  lines.push("");
  lines.push(`> ${manifest.methodText ?? ""}`);
  lines.push("");
  lines.push("## \u8F93\u51FA\u6587\u4EF6");
  lines.push("");
  for (const o of manifest.outputs ?? []) lines.push(`- ${OUTPUT_LABELS[o.kind] ?? o.kind}\uFF1A\`${displayOutputPath(o)}\``);
  lines.push("");
  lines.push("## \u5408\u89C4\u4E0E\u9690\u79C1");
  lines.push("");
  for (const c2 of manifest.compliance ?? []) lines.push(`- ${c2}`);
  lines.push("");
  return `${lines.join("\n")}
`;
}

// src/reproduce.js
import { basename as basename3 } from "node:path";
function epsgForTarget(to) {
  if (to === "wgs84") return "EPSG:4326";
  if (to === "cgcs2000") return "EPSG:4490";
  if (to === "epsg3857") return "EPSG:3857";
  const projEpsg = getProjectedEpsgCode(to);
  if (projEpsg) return projEpsg;
  return null;
}
function buildReproduceScript(manifest) {
  const geoOutput = (manifest.outputs ?? []).find((o) => o.kind === "clean_geojson");
  const csvOutput = (manifest.outputs ?? []).find((o) => o.kind === "clean_csv");
  const geoName = geoOutput ? geoOutput.relativePath ?? basename3(geoOutput.path) : "clean.geojson";
  const csvName = csvOutput ? csvOutput.relativePath ?? basename3(csvOutput.path) : "clean.csv";
  const to = manifest.params?.to ?? "wgs84";
  const epsg = epsgForTarget(to);
  const inputName = manifest.input?.name ?? "input";
  const inputSha = manifest.input?.sha256 ?? "";
  const version = manifest.version ?? "";
  const crsNote = epsg ? `Target CRS: ${epsg}` : `Target CRS: ${to.toUpperCase()} (non-EPSG offset CRS; specify manually when overlaying in GIS)`;
  const crsLine = epsg ? `gdf = gdf.set_crs("${epsg}", allow_override=True)` : `# \u6CE8\u610F\uFF1A${to.toUpperCase()} \u4E3A\u56FD\u5185\u504F\u79FB\u5750\u6807\u7CFB\uFF0C\u65E0\u6807\u51C6 EPSG\uFF0C\u8BF7\u52FF\u8BEF\u6807\u4E3A EPSG:4326`;
  const recProj = manifest.scienceAudit?.distortion?.recommendedProjection;
  const leak = manifest.scienceAudit?.leakage;
  const scienceLines = [];
  if (recProj?.epsg) {
    scienceLines.push(`# \u63A8\u8350\u6295\u5F71\uFF08\u9762\u79EF/\u8DDD\u79BB/\u6838\u5BC6\u5EA6\u8BA1\u7B97\uFF09\uFF1A${recProj.name} (${recProj.epsg})`);
    if (/^EPSG:\d+$/i.test(recProj.epsg)) {
      scienceLines.push(`#   gdf_proj = gdf.to_crs("${recProj.epsg}")`);
    }
  }
  if (leak?.riskLevel === "high" || leak?.riskLevel === "medium") {
    scienceLines.push(`# GeoAI \u7A7A\u95F4\u6CC4\u9732\u98CE\u9669\uFF1A${leak.riskLevel}\uFF1B\u5EFA\u8BAE\u91C7\u7528 Spatial Block CV\uFF08\u63A8\u8350\u5757\u5C3A\u5EA6\u7EA6 ${leak.recommendedBlockKm ?? "\u2014"} km\uFF09`);
  }
  const scienceNote = scienceLines.length > 0 ? `
    ${scienceLines.join("\n    ")}` : "";
  return `#!/usr/bin/env python3
"""
GeoDoctor v${version} \u53EF\u590D\u73B0\u6570\u636E\u6821\u9A8C\u4E0E\u52A0\u8F7D\u811A\u672C\u3002
\u539F\u59CB\u6587\u4EF6: ${inputName} (SHA-256: ${inputSha})
${crsNote}

\u8FD0\u884C\u65B9\u5F0F:
    python reproduce.py
\u4F9D\u8D56\uFF08\u6309\u9700\uFF09:
    pip install geopandas pandas
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
MANIFEST_PATH = HERE / "manifest.json"
GEOJSON_PATH = HERE / ${JSON.stringify(geoName)}
CSV_PATH = HERE / ${JSON.stringify(csvName)}


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def verify_outputs() -> dict:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    for item in manifest.get("outputs", []):
        rel = item.get("relativePath") or Path(item["path"]).name
        p = HERE / rel
        if not p.exists():
            raise FileNotFoundError(f"\u7F3A\u5931\u8F93\u51FA\u6587\u4EF6: {rel}")
        actual = sha256_file(p)
        if item.get("sha256") and actual != item["sha256"]:
            raise ValueError(f"SHA-256 \u4E0D\u4E00\u81F4: {rel} (expected {item['sha256'][:12]}..., got {actual[:12]}...)")
    print(f"[OK] manifest \u6821\u9A8C\u901A\u8FC7\uFF08{len(manifest.get('outputs', []))} \u4E2A\u8F93\u51FA\u6587\u4EF6\uFF09")
    return manifest


def load_data():
    import geopandas as gpd
    import pandas as pd

    gdf = gpd.read_file(GEOJSON_PATH)
    ${crsLine}${scienceNote}
    df = pd.read_csv(CSV_PATH, encoding="utf-8-sig")
    print(f"[OK] \u5DF2\u52A0\u8F7D GeoDataFrame: {len(gdf)} \u8981\u7D20\uFF1BCSV: {len(df)} \u884C")
    return gdf, df


if __name__ == "__main__":
    verify_outputs()
    try:
        load_data()
    except ImportError:
        print("[INFO] \u672A\u5B89\u88C5 geopandas/pandas\uFF1B\u54C8\u5E0C\u6821\u9A8C\u5DF2\u5B8C\u6210\u3002")
`;
}

// src/convert.js
var EXCLUDED_CODE_LABELS = {
  MISSING_COORD: "\u5750\u6807\u7F3A\u5931",
  UNPARSEABLE_COORD: "\u65E0\u6CD5\u89E3\u6790",
  OUT_OF_RANGE: "\u8D85\u51FA\u8303\u56F4",
  ZERO_COORD: "\u96F6\u5750\u6807\u5360\u4F4D",
  PROJECTED_COORDS: "\u6295\u5F71\u5750\u6807",
  UNSUPPORTED_CRS: "\u4E0D\u652F\u6301\u7684\u5750\u6807\u7CFB",
  NO_VALID_ROWS: "\u65E0\u6709\u6548\u6837\u70B9",
  EMPTY_GEOMETRY: "\u51E0\u4F55\u4E3A\u7A7A",
  PARTIAL_FEATURE: "\u8981\u7D20\u542B\u65E0\u6548\u5750\u6807\uFF08\u6574\u4F53\u5254\u9664\uFF09",
  FEATURE_EXCLUDED: "\u8981\u7D20\u542B\u65E0\u6548\u5750\u6807\uFF08\u6574\u4F53\u5254\u9664\uFF09"
};
function sha256Text(text) {
  return createHash2("sha256").update(text, "utf8").digest("hex");
}
function safeBaseName(filePath) {
  const raw = basename4(filePath, extname2(filePath));
  const cleaned = raw.replace(/[^\p{L}\p{N}_.-]+/gu, "_").replace(/^_+|_+$/g, "");
  return cleaned || "data";
}
var PLAIN_NUMBER_RE = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;
function csvField(value) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s) && !PLAIN_NUMBER_RE.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s) || /^\s|\s$/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}
function toCsvString(headers, rows) {
  const lines = [headers.map(csvField).join(",")];
  for (const row of rows) lines.push(row.map(csvField).join(","));
  return `${lines.join("\r\n")}\r
`;
}
function formatCoord(value, targetCrs) {
  return Number(value.toFixed(isGeographic(targetCrs) ? 6 : 3));
}
function buildMethodText(parts) {
  const { version, totalRows, validRows, excludedRows, sourceCounts, to, shift, fixes, sha256 } = parts;
  const segs = [];
  segs.push(`\u6570\u636E\u9884\u5904\u7406\u8BF4\u660E\uFF1A\u539F\u59CB\u6570\u636E\u5171 ${totalRows} \u6761\u8BB0\u5F55\uFF0C\u7ECF GeoDoctor ${version} \u4F53\u68C0\u540E\u7EB3\u5165 ${validRows} \u6761\u6709\u6548\u6837\u70B9`);
  if (excludedRows.length > 0) {
    const counts = {};
    for (const entry of excludedRows) {
      const code = entry.codes.find((c2) => c2 !== "FEATURE_EXCLUDED") ?? entry.codes[0] ?? "UNKNOWN";
      counts[code] = (counts[code] ?? 0) + 1;
    }
    const detail = Object.entries(counts).map(([code, n]) => `${EXCLUDED_CODE_LABELS[code] ?? code} ${n} \u6761`).join("\u3001");
    segs.push(`\uFF08\u5254\u9664 ${excludedRows.length} \u6761\uFF1A${detail}\uFF09`);
  }
  segs.push("\u3002");
  const srcEntries = Object.entries(sourceCounts).filter(([crs]) => crs !== "unknown");
  const toLabel = getCrsLabel(to);
  if (srcEntries.length === 1 && srcEntries[0][0] === to) {
    segs.push(`\u539F\u59CB\u5750\u6807\u5747\u4E3A ${toLabel}\uFF0C\u65E0\u9700\u5750\u6807\u8F6C\u6362\u3002`);
  } else {
    const srcPart = srcEntries.map(([crs, n]) => `${getCrsLabel(crs)} ${n} \u6761`).join("\u3001");
    if (srcEntries.length === 1) {
      segs.push(`\u539F\u59CB\u5750\u6807\u4E3A ${getCrsLabel(srcEntries[0][0])}\uFF08${srcEntries[0][1]} \u6761\uFF09\uFF0C\u5DF2\u8F6C\u6362\u4E3A ${toLabel}\u3002`);
    } else {
      segs.push(`\u539F\u59CB\u5750\u6807\u6D89\u53CA ${srcEntries.length} \u79CD\u5750\u6807\u7CFB\uFF08${srcPart}\uFF09\uFF0C\u5DF2\u7EDF\u4E00\u8F6C\u6362\u4E3A ${toLabel}\u3002`);
    }
    if (shift.maxMeters > 0.05) {
      segs.push(`\u8F6C\u6362\u5F15\u8D77\u7684\u6C34\u5E73\u4F4D\u79FB\u5747\u503C\u4E3A ${shift.meanMeters.toFixed(1)} m\u3001\u6700\u5927\u4E3A ${shift.maxMeters.toFixed(1)} m\u3002`);
    }
    const hadOffsetCrs = srcEntries.some(([crs]) => crs === "gcj02" || crs === "bd09");
    if (hadOffsetCrs && shift.maxMeters > 0.05) {
      segs.push("GCJ-02/BD-09 \u504F\u79FB\u91C7\u7528\u516C\u5F00\u8FD1\u4F3C\u7B97\u6CD5\uFF08\u5883\u5185 GCJ-02 \u5F80\u8FD4\u8BEF\u5DEE < 0.01 m\uFF1BBD-09 \u516C\u5F0F\u56FA\u6709\u5F80\u8FD4\u8BEF\u5DEE < 0.25 m\uFF0C\u9AD8\u7EAC\u4E1C\u5317\u89D2\u6700\u5927\u7EA6 0.24 m\uFF09\uFF0C\u7ED3\u679C\u4E0D\u53EF\u7528\u4E8E\u6D4B\u7ED8\u6216\u6CD5\u5B9A\u7528\u9014\u3002");
    }
    const onlyEquivalent = srcEntries.every(([crs]) => crs === "cgcs2000" || crs === "wgs84");
    if (onlyEquivalent && (srcEntries.some(([crs]) => crs === "cgcs2000") || to === "cgcs2000")) {
      segs.push("CGCS2000 \u4E0E WGS84 \u7684\u5DEE\u5F02\u5C0F\u4E8E 0.1 m\uFF0C\u672C\u5DE5\u5177\u6309\u4E00\u81F4\u5904\u7406\u3002");
    }
  }
  const fixParts = [];
  if (fixes.swappedFixed) fixParts.push("\u4FEE\u6B63\u7ECF/\u7EAC\u5217\u53CD\u5E8F 1 \u5904");
  if (fixes.dmsNormalized > 0) fixParts.push(`\u5EA6\u5206\u79D2\u5F52\u4E00\u5316 ${fixes.dmsNormalized} \u6761`);
  if (fixes.combinedSplitRows > 0) fixParts.push(`\u5408\u5E76\u5750\u6807\u5217\u62C6\u89E3 ${fixes.combinedSplitRows} \u6761`);
  if (fixes.lowPrecisionRows > 0) fixParts.push(`\u4F4E\u7CBE\u5EA6\u63D0\u9192 ${fixes.lowPrecisionRows} \u6761`);
  if (fixParts.length > 0) segs.push(`\u4F53\u68C0\u540C\u65F6${fixParts.join("\u3001")}\u3002`);
  segs.push(`\u539F\u59CB\u6587\u4EF6 SHA-256 \u524D 12 \u4F4D\u4E3A ${sha256.slice(0, 12)}\uFF0C\u5B8C\u6574\u53C2\u6570\u3001\u5254\u9664\u660E\u7EC6\u4E0E\u8F93\u51FA\u6587\u4EF6\u6821\u9A8C\u503C\u89C1 manifest.json\uFF08\u53EF\u8FD0\u884C reproduce.py \u6216 geodoctor verify \u590D\u6838\uFF09\u3002`);
  return segs.join("");
}
var COMPLIANCE_NOTES = [
  "\u672C\u62A5\u544A\u4E2D\u7684\u793A\u610F\u5730\u56FE\u53EA\u5C55\u793A\u70B9\u4F4D\u4E0E\u7ECF\u7EAC\u7F51\uFF0C\u4E0D\u542B\u884C\u653F\u754C\u7EBF\u6216\u5E95\u56FE\uFF0C\u4E0D\u5C5E\u4E8E\u6807\u51C6\u5730\u56FE\u3002\u8BBA\u6587/\u516C\u5F00\u51FA\u7248\u82E5\u9700\u5E95\u56FE\u6216\u884C\u653F\u754C\u7EBF\uFF0C\u8BF7\u4F7F\u7528\u81EA\u7136\u8D44\u6E90\u90E8\u6807\u51C6\u5730\u56FE\u670D\u52A1\uFF08bzdt.ch.mnr.gov.cn\uFF09\u5E76\u6309\u89C4\u5B9A\u6807\u6CE8\u5BA1\u56FE\u53F7\uFF0C\u4E0D\u5F97\u81EA\u884C\u7ED8\u5236\u6216\u4FEE\u6539\u56FD\u754C\u3001\u7701\u754C\u3002",
  "GCJ-02 / BD-09 \u8F6C\u6362\u4E3A\u516C\u5F00\u8FD1\u4F3C\u7B97\u6CD5\uFF08\u5883\u5185 GCJ-02 \u5F80\u8FD4\u8BEF\u5DEE < 0.01 m\uFF1BBD-09 \u516C\u5F0F\u56FA\u6709\u5F80\u8FD4\u8BEF\u5DEE < 0.25 m\uFF09\uFF0C\u4E0D\u53EF\u7528\u4E8E\u6D4B\u7ED8\u3001\u5BFC\u822A\u7B49\u6CD5\u5B9A\u7528\u9014\uFF1BCGCS2000 \u4E0E WGS84 \u5728\u672C\u5DE5\u5177\u7CBE\u5EA6\u4E0B\u89C6\u4E3A\u4E00\u81F4\uFF08\u5DEE\u5F02 < 0.1 m\uFF09\u3002outOfChina \u7C97\u77E9\u5F62\u6CBF\u7528\u516C\u5F00\u7B97\u6CD5\uFF08\u542B\u5B5F\u4E70\u3001\u65B0\u52A0\u5761\u7B49\u5883\u5916\u57CE\u5E02\uFF0C\u771F\u5B9E\u4E2D\u56FD\u9886\u571F\u8DDD\u77E9\u5F62\u8FB9\u754C \u22652\xB0\uFF09\u3002",
  "\u6240\u6709\u5904\u7406\u5747\u5728\u672C\u673A\u5B8C\u6210\uFF0C\u672A\u4E0A\u4F20\u6570\u636E\uFF1B\u539F\u59CB\u6587\u4EF6\u672A\u88AB\u4FEE\u6539\uFF0C\u6240\u6709\u4FEE\u6B63\u4E0E\u5254\u9664\u8BB0\u5F55\u4FDD\u5B58\u5728 manifest.json \u4E0E\u6E05\u6D17\u7ED3\u679C\u4E2D\u3002"
];
function buildOutputs(analysis, options) {
  const to = options.to;
  const validRecords = analysis.records.filter((r) => r.status === "valid");
  const isGeoJson = analysis.mapping.kind === "geojson";
  if (validRecords.some((r) => r.sourceCrs === null)) {
    throw new GeodoctorError(
      "CRS_REQUIRED",
      "\u5B58\u5728\u672A\u786E\u8BA4\u6765\u6E90\u5750\u6807\u7CFB\u7684\u6709\u6548\u6837\u70B9\uFF0C\u4E0D\u80FD\u76F4\u63A5\u8F6C\u6362\u3002\u8BF7\u5148\u5411\u7528\u6237\u786E\u8BA4\u6570\u636E\u6765\u6E90\uFF0C\u518D\u901A\u8FC7 from \u53C2\u6570\u6307\u5B9A\u6765\u6E90\u5750\u6807\u7CFB\uFF08wgs84 / cgcs2000 / gcj02 / bd09 / epsg3857\uFF0C\u6216 CGCS2000 \u9AD8\u65AF-\u514B\u5415\u683C / UTM EPSG \u5982 epsg:4528 / epsg:32650\uFF09\u3002",
      analysis.crs.questionForUser ?? "\u8BF7\u901A\u8FC7 from \u53C2\u6570\u6307\u5B9A\u6765\u6E90\u5750\u6807\u7CFB\uFF08wgs84 / cgcs2000 / gcj02 / bd09 / epsg3857\uFF0C\u6216\u53D7\u652F\u6301\u7684\u6295\u5F71 EPSG\uFF09\u3002"
    );
  }
  const clampedRows = [];
  const converted = validRecords.map((r) => {
    const [outLon, outLat] = convertPoint(r.lon, r.lat, r.sourceCrs, to);
    const [inLon, inLat] = isGeographic(r.sourceCrs) ? [r.lon, r.lat] : toWgs84(r.lon, r.lat, r.sourceCrs);
    const [outGeoLon, outGeoLat] = isGeographic(to) ? [outLon, outLat] : toWgs84(outLon, outLat, to);
    let shiftMeters = haversineMeters(inLon, inLat, outGeoLon, outGeoLat);
    if (to === "epsg3857" && Math.abs(inLat) > WEB_MERCATOR_MAX_LAT) {
      clampedRows.push(r.row);
      shiftMeters = 0;
    }
    return {
      record: r,
      outLon: formatCoord(outLon, to),
      outLat: formatCoord(outLat, to),
      shiftMeters,
      origLon: inLon,
      origLat: inLat,
      mapLon: outGeoLon,
      mapLat: outGeoLat,
      status: r.sourceCrs !== to ? "converted" : r.swapped || r.dms || r.codes.length > 0 ? "fixed" : "ok"
    };
  });
  let sumShift = 0;
  let maxShift = 0;
  for (const c2 of converted) {
    sumShift += c2.shiftMeters;
    if (c2.shiftMeters > maxShift) maxShift = c2.shiftMeters;
  }
  const shift = {
    meanMeters: converted.length > 0 ? Math.round(sumShift / converted.length * 100) / 100 : 0,
    maxMeters: Math.round(maxShift * 100) / 100,
    convertedRows: converted.length
  };
  let cleanCsv = "";
  let cleanGeoJson = null;
  if (!isGeoJson) {
    const headers = analysis.input.columns ?? [];
    const outHeaders = [
      ...headers,
      `geodoctor_lon_${to}`,
      `geodoctor_lat_${to}`,
      "geodoctor_source_crs",
      "geodoctor_status",
      "geodoctor_issues"
    ];
    const outRows = converted.map((c2) => [
      ...c2.record.cells,
      c2.outLon,
      c2.outLat,
      c2.record.sourceCrs,
      c2.status,
      c2.record.codes.join("|")
    ]);
    cleanCsv = toCsvString(outHeaders, outRows);
    cleanGeoJson = {
      type: "FeatureCollection",
      name: safeBaseName(analysis.input.path),
      features: converted.map((c2) => {
        const properties = {};
        headers.forEach((h, i) => {
          properties[h] = c2.record.cells[i];
        });
        properties.geodoctor_row = c2.record.row;
        properties.geodoctor_source_crs = c2.record.sourceCrs;
        return {
          type: "Feature",
          properties,
          geometry: { type: "Point", coordinates: [c2.outLon, c2.outLat] }
        };
      })
    };
  } else {
    const crs = analysis.crs.sources.length === 1 ? analysis.crs.sources[0] : null;
    const byPosition = new Map(converted.map((c2) => [`${c2.record.featureIndex}:${c2.record.featurePositionIndex}`, c2]));
    const totalByFeature = /* @__PURE__ */ new Map();
    const validByFeature = /* @__PURE__ */ new Map();
    for (const r of analysis.records) totalByFeature.set(r.featureIndex, (totalByFeature.get(r.featureIndex) ?? 0) + 1);
    for (const c2 of converted) validByFeature.set(c2.record.featureIndex, (validByFeature.get(c2.record.featureIndex) ?? 0) + 1);
    const sourceFeatures = analysis.geo.type === "FeatureCollection" ? analysis.geo.features : analysis.geo.type === "Feature" ? [analysis.geo] : [{ type: "Feature", properties: {}, geometry: analysis.geo }];
    const outFeatures = sourceFeatures.map((feature, fi) => {
      const validCount = validByFeature.get(fi) ?? 0;
      if (validCount === 0 || validCount !== totalByFeature.get(fi)) return null;
      let positionIndex = 0;
      const walkCoords = (node) => {
        if (!Array.isArray(node)) return node;
        if (isPositionLike(node)) {
          const match = byPosition.get(`${fi}:${positionIndex}`);
          positionIndex += 1;
          if (!match) return node;
          return [match.outLon, match.outLat, ...node.slice(2)];
        }
        return node.map((child) => walkCoords(child));
      };
      const walkGeometry = (geometry) => {
        if (!geometry || typeof geometry !== "object") return geometry;
        if (geometry.type === "GeometryCollection") {
          return { ...geometry, geometries: (geometry.geometries ?? []).map((g) => walkGeometry(g)) };
        }
        return { ...geometry, coordinates: walkCoords(geometry.coordinates) };
      };
      return {
        ...feature,
        properties: { ...feature.properties && typeof feature.properties === "object" ? feature.properties : {}, geodoctor_source_crs: crs },
        geometry: walkGeometry(feature.geometry)
      };
    }).filter((feature) => feature !== null);
    cleanGeoJson = { type: "FeatureCollection", name: safeBaseName(analysis.input.path), features: outFeatures };
    const headers = ["geodoctor_feature_index", `geodoctor_lon_${to}`, `geodoctor_lat_${to}`, "geodoctor_source_crs", "geodoctor_status", "geodoctor_issues"];
    const outRows = converted.map((c2) => [c2.record.featureIndex + 1, c2.outLon, c2.outLat, c2.record.sourceCrs, c2.status, c2.record.codes.join("|")]);
    cleanCsv = toCsvString(headers, outRows);
  }
  const base = safeBaseName(analysis.input.path);
  const outDir = options.outDir ?? resolve(options.cwd ?? process.cwd(), options.outputDirName ?? "geodoctor-out", base);
  const files = {
    cleanCsv: { kind: "clean_csv", path: join(outDir, `${base}_clean.csv`), content: `\uFEFF${cleanCsv}` },
    cleanGeoJson: { kind: "clean_geojson", path: join(outDir, `${base}_clean.geojson`), content: `${JSON.stringify(cleanGeoJson, null, 2)}
` }
  };
  const sourceCounts = analysis.stats.crsCounts;
  const fixes = {
    swappedFixed: analysis.stats.swappedFixed,
    dmsNormalized: analysis.stats.dmsNormalized,
    combinedSplitRows: analysis.stats.combinedSplitRows ?? 0,
    lowPrecisionRows: analysis.stats.lowPrecisionRows,
    duplicateGroups: analysis.stats.duplicateGroups,
    outsideChinaRows: analysis.stats.outsideChinaRows
  };
  const generatedAt = options.now ?? (/* @__PURE__ */ new Date()).toISOString();
  const methodText = buildMethodText({
    version: TOOL_VERSION,
    totalRows: analysis.stats.totalRows,
    validRows: analysis.stats.validRows,
    excludedRows: analysis.excludedRows,
    sourceCounts,
    to,
    shift,
    fixes,
    sha256: analysis.input.sha256
  });
  const publicSummary = toPublicSummary(analysis, { maxIssues: 500 });
  const mapPoints = converted.map((c2) => {
    const codes = c2.record.codes.length > 0 ? `\uFF08${c2.record.codes.join("\u3001")}\uFF09` : "";
    const hasShift = c2.shiftMeters > 0.5 && isGeographic(c2.record.sourceCrs) && isGeographic(to);
    return {
      lon: c2.mapLon,
      lat: c2.mapLat,
      ...hasShift ? { origLon: c2.origLon, origLat: c2.origLat, shiftMeters: Math.round(c2.shiftMeters * 10) / 10 } : {},
      status: c2.status === "ok" ? "ok" : "fixed",
      label: c2.record.label,
      title: `${c2.record.label ? `${c2.record.label} \xB7 ` : ""}\u7B2C ${c2.record.row} \u884C${codes}`
    };
  });
  const title = options.title ?? `${base} \xB7 \u6837\u70B9\u793A\u610F`;
  const subtitle = `${converted.length} \u4E2A\u6709\u6548\u6837\u70B9 \xB7 \u76EE\u6807\u5750\u6807\u7CFB ${getCrsLabel(to)} \xB7 \u70B9\u4F4D\u4E3A\u793A\u610F\u6295\u5F71`;
  const svg = buildSvgMap(mapPoints, { title, subtitle, avoidLabelOverlap: true });
  const filesList = [files.cleanCsv, files.cleanGeoJson];
  const metaOf = (file) => ({
    kind: file.kind,
    path: file.path,
    relativePath: basename4(file.path),
    written: options.dryRun !== true,
    bytes: Buffer.byteLength(file.content, "utf8"),
    sha256: sha256Text(file.content)
  });
  const reportEnabled = options.writeReport !== false;
  const reproducePath = join(outDir, "reproduce.py");
  const reportPaths = reportEnabled ? { html: join(outDir, "report.html"), md: join(outDir, "report.md"), svg: join(outDir, "map.svg") } : null;
  const plannedOutputs = [
    ...filesList.map(metaOf),
    { kind: "reproduce_py", path: reproducePath, relativePath: "reproduce.py", written: options.dryRun !== true, bytes: null, sha256: null },
    ...reportEnabled ? [
      { kind: "report_html", path: reportPaths.html, relativePath: "report.html", written: options.dryRun !== true, bytes: null, sha256: null },
      { kind: "report_md", path: reportPaths.md, relativePath: "report.md", written: options.dryRun !== true, bytes: null, sha256: null },
      { kind: "map_svg", path: reportPaths.svg, relativePath: "map.svg", written: options.dryRun !== true, bytes: null, sha256: null }
    ] : []
  ];
  const manifest = {
    tool: "geodoctor",
    version: TOOL_VERSION,
    generatedAt,
    input: {
      ...analysis.input,
      relativePath: analysis.input.name
    },
    params: {
      from: analysis.crs.resolution === "per-row" ? "per-row" : analysis.crs.sources[0] ?? options.from ?? "auto",
      to,
      region: options.region ?? "auto",
      title
    },
    crs: {
      resolution: analysis.crs.resolution,
      perRow: analysis.crs.perRow,
      sources: Object.entries(sourceCounts).map(([crs, count]) => ({ crs, count }))
    },
    stats: {
      ...analysis.stats,
      convertedRows: converted.length
    },
    shift,
    fixes,
    scienceAudit: analysis.scienceAudit ?? null,
    excluded: analysis.excludedRows,
    outputs: plannedOutputs,
    assessment: {
      verdict: analysis.verdict,
      issueCounts: publicSummary.issueCounts,
      issueTotal: publicSummary.issueTotal,
      issuesTruncated: publicSummary.issuesTruncated,
      issues: publicSummary.issues
    },
    warnings: [],
    methodText,
    compliance: COMPLIANCE_NOTES
  };
  const reproduceContent = buildReproduceScript(manifest);
  const fill = (kind, content) => {
    const entry = manifest.outputs.find((o) => o.kind === kind);
    if (entry) {
      entry.bytes = Buffer.byteLength(content, "utf8");
      entry.sha256 = sha256Text(content);
    }
  };
  filesList.push({ kind: "reproduce_py", path: reproducePath, content: reproduceContent });
  fill("reproduce_py", reproduceContent);
  if (reportEnabled) {
    const reportMdContent = renderReportMarkdown(manifest);
    const svgContent = `${svg}
`;
    fill("report_md", reportMdContent);
    fill("map_svg", svgContent);
    const reportHtmlContent = renderReportHtml(manifest, mapPoints, { svg, reproduceScript: reproduceContent });
    filesList.push({ kind: "report_html", path: reportPaths.html, content: reportHtmlContent });
    filesList.push({ kind: "report_md", path: reportPaths.md, content: reportMdContent });
    filesList.push({ kind: "map_svg", path: reportPaths.svg, content: svgContent });
  }
  return { outDir, base, filesList, manifest, title, subtitle, clampedRows };
}
function buildHypothesisPreviewBundle(analysis, options) {
  const validRecords = analysis.records.filter((r) => r.status === "valid" && Math.abs(r.lon) <= 180 && Math.abs(r.lat) <= 90);
  const base = safeBaseName(analysis.input.path);
  const outDir = options.outDir ?? resolve(options.cwd ?? process.cwd(), options.outputDirName ?? "geodoctor-out", base);
  const candidates = ["wgs84", "gcj02", "bd09"];
  const features = [];
  for (const cand of candidates) {
    for (const r of validRecords) {
      const [lon, lat] = convertPoint(r.lon, r.lat, cand, "wgs84");
      features.push({
        type: "Feature",
        properties: {
          geodoctor_hypothesis: cand,
          geodoctor_hypothesis_label: getCrsLabel(cand),
          geodoctor_row: r.row,
          label: r.label ?? ""
        },
        geometry: { type: "Point", coordinates: [formatCoord(lon, "wgs84"), formatCoord(lat, "wgs84")] }
      });
    }
  }
  const content = `${JSON.stringify({ type: "FeatureCollection", name: `${base}_hypotheses_compare`, features }, null, 2)}
`;
  const filePath = join(outDir, "hypotheses_compare.geojson");
  const dryRun = options.dryRun === true;
  if (!dryRun) {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(filePath, content, "utf8");
  }
  const outputs = [
    {
      kind: "hypotheses_geojson",
      path: filePath,
      relativePath: "hypotheses_compare.geojson",
      written: !dryRun,
      bytes: dryRun ? null : Buffer.byteLength(content, "utf8"),
      sha256: dryRun ? null : sha256Text(content)
    }
  ];
  return {
    ok: true,
    dryRun,
    verdict: analysis.verdict,
    from: null,
    to: "wgs84",
    outDir,
    stats: { ...analysis.stats, convertedRows: 0 },
    shift: { meanMeters: 0, maxMeters: 0, convertedRows: 0 },
    excluded: analysis.excludedRows.slice(0, 200),
    excludedRowsTruncated: analysis.excludedRows.length > 200,
    outputs,
    reportPath: null,
    manifestPath: null,
    methodText: `\u5DF2\u5BFC\u51FA\u4E09\u5047\u8BBE\u5BF9\u7167\u56FE\u5C42 hypotheses_compare.geojson\uFF08\u5171 ${features.length} \u4E2A\u8981\u7D20\uFF0C\u6309 geodoctor_hypothesis \u5B57\u6BB5\u533A\u5206 WGS84 / GCJ-02 / BD-09\uFF09\u3002\u8BF7\u5728 QGIS \u4E2D\u53E0\u52A0\u536B\u661F\u5E95\u56FE\u6309\u5B57\u6BB5\u5206\u8272\u6838\u5BF9\uFF0C\u786E\u8BA4\u6B63\u786E\u6765\u6E90\u540E\u518D\u6267\u884C\u6B63\u5F0F\u8F6C\u6362\u3002`,
    warnings: ["\u8FD9\u662F\u7528\u4E8E\u8089\u773C\u6838\u5BF9\u6765\u6E90\u5750\u6807\u7CFB\u7684\u4E34\u65F6\u5BF9\u7167\u6587\u4EF6\uFF0C\u4E0D\u662F\u6700\u7EC8\u6E05\u6D17\u4EA7\u7269\u3002"],
    manifest: null
  };
}
function finalizeConversion(analysis, options) {
  if (options.hypothesisPreview === true) {
    return buildHypothesisPreviewBundle(analysis, options);
  }
  const to = options.to === void 0 || options.to === null || options.to === "" ? "wgs84" : requireCrs(options.to, "\u76EE\u6807\u5750\u6807\u7CFB");
  if (analysis.verdict === "blocked") {
    const errors = analysis.issues.filter((i) => i.severity === "error").slice(0, 3).map((i) => i.message);
    throw new GeodoctorError("BLOCKED", `\u6570\u636E\u4F53\u68C0\u672A\u901A\u8FC7\uFF0C\u65E0\u6CD5\u8F6C\u6362\uFF1A${errors.join("\uFF1B")}`, "\u8BF7\u5148\u6839\u636E geodoctor_inspect \u7684\u8F93\u51FA\u4FEE\u6B63\u6570\u636E\u6216\u53C2\u6570\u3002");
  }
  const prepared = buildOutputs(analysis, { ...options, to });
  const dryRun = options.dryRun === true;
  const written = [];
  const warnings = [];
  if (analysis.stats.errorRows > 0) {
    warnings.push(
      analysis.mapping.kind === "geojson" ? `\u6709 ${analysis.stats.errorRows} \u4E2A\u65E0\u6548\u5750\u6807\u4F4D\u7F6E\uFF08\u6216\u542B\u65E0\u6548\u5750\u6807\u7684\u8981\u7D20\uFF09\u5DF2\u4ECE\u8F6C\u6362\u7ED3\u679C\u4E2D\u5254\u9664\u3002` : `\u6709 ${analysis.stats.errorRows} \u884C\u65E0\u6548\u5750\u6807\u5DF2\u4ECE\u8F6C\u6362\u7ED3\u679C\u4E2D\u5254\u9664\u3002`
    );
  }
  if (prepared.clampedRows.length > 0) {
    warnings.push(`\u6709 ${prepared.clampedRows.length} \u884C\u7EAC\u5EA6\u8D85\u51FA Web \u58A8\u5361\u6258\u6709\u6548\u8303\u56F4\uFF08\xB185.051\xB0\uFF09\uFF0C\u6295\u5F71\u7ED3\u679C\u88AB\u94B3\u5236\u5728\u8FB9\u754C\u4E14\u4E0D\u8BA1\u5165\u8F6C\u6362\u4F4D\u79FB\uFF1B\u5EFA\u8BAE\u5148\u88C1\u526A\u6216\u6539\u7528\u5176\u4ED6\u6295\u5F71\u3002`);
  }
  if (to !== "wgs84" && to !== "cgcs2000") {
    warnings.push(`GeoJSON \u6807\u51C6\u5750\u6807\u7CFB\u4E3A WGS84\uFF1B\u672C\u6B21 GeoJSON \u8F93\u51FA\u4E3A ${getCrsLabel(to)}\uFF0C\u5BFC\u5165 QGIS/ArcGIS \u65F6\u8BF7\u624B\u52A8\u6307\u5B9A\u5750\u6807\u7CFB\u3002`);
  }
  if (analysis.crs.resolution === "hint") {
    warnings.push(`\u6765\u6E90\u5750\u6807\u7CFB\u7531${analysis.crs.hintEvidence}\u63A8\u65AD\u4E3A ${getCrsLabel(analysis.crs.headerHint)}\uFF0C\u5982\u4E0E\u5B9E\u9645\u60C5\u51B5\u4E0D\u7B26\u8BF7\u7528 from \u663E\u5F0F\u6307\u5B9A\u540E\u91CD\u8DD1\u3002`);
  }
  prepared.manifest.warnings = warnings;
  if (!dryRun) {
    if (existsSync(prepared.outDir) && !statSync2(prepared.outDir).isDirectory()) {
      throw new GeodoctorError("OUTDIR_INVALID", `\u8F93\u51FA\u8DEF\u5F84\u5DF2\u5B58\u5728\u4E14\u4E0D\u662F\u76EE\u5F55\uFF1A${prepared.outDir}`, "\u8BF7\u628A outDir \u6307\u5411\u4E00\u4E2A\u76EE\u5F55\uFF08\u4E0D\u5B58\u5728\u4F1A\u81EA\u52A8\u521B\u5EFA\uFF09\uFF0C\u6216\u6362\u4E00\u4E2A\u8DEF\u5F84\u3002");
    }
    mkdirSync(prepared.outDir, { recursive: true });
    for (const file of prepared.filesList) {
      writeFileSync(file.path, file.content, "utf8");
      const buf = Buffer.from(file.content, "utf8");
      written.push({
        kind: file.kind,
        path: file.path,
        relativePath: basename4(file.path),
        written: true,
        bytes: buf.length,
        sha256: sha256Text(file.content)
      });
    }
    prepared.manifest.outputs = written.map((entry) => ({ ...entry }));
    const manifestText = `${JSON.stringify(prepared.manifest, null, 2)}
`;
    const manifestPath = join(prepared.outDir, "manifest.json");
    writeFileSync(manifestPath, manifestText, "utf8");
    written.push({
      kind: "manifest",
      path: manifestPath,
      relativePath: "manifest.json",
      written: true,
      bytes: Buffer.byteLength(manifestText, "utf8"),
      sha256: sha256Text(manifestText)
    });
  }
  const outputs = dryRun ? [
    ...prepared.filesList.map((f) => ({ kind: f.kind, path: f.path, relativePath: basename4(f.path), written: false, bytes: null, sha256: null })),
    { kind: "manifest", path: join(prepared.outDir, "manifest.json"), relativePath: "manifest.json", written: false, bytes: null, sha256: null }
  ] : written;
  const writtenOutputs = dryRun ? [] : outputs;
  const reportEntry = writtenOutputs.find((o) => o.kind === "report_html") ?? null;
  const manifestEntry = writtenOutputs.find((o) => o.kind === "manifest") ?? null;
  return {
    ok: true,
    dryRun,
    verdict: analysis.verdict,
    from: analysis.crs.resolution === "per-row" ? "per-row" : analysis.crs.sources[0] ?? null,
    to,
    outDir: prepared.outDir,
    stats: prepared.manifest.stats,
    shift: prepared.manifest.shift,
    excluded: analysis.excludedRows.slice(0, 200),
    excludedRowsTruncated: analysis.excludedRows.length > 200,
    outputs,
    reportPath: reportEntry ? reportEntry.path : null,
    manifestPath: manifestEntry ? manifestEntry.path : null,
    methodText: prepared.manifest.methodText,
    warnings,
    manifest: prepared.manifest
  };
}
async function convertDatasetAsync(filePath, options = {}) {
  const analysis = await analyzeDatasetAsync(filePath, options);
  return finalizeConversion(analysis, options);
}

// src/diagnose-crs.js
function normLabel(value) {
  return String(value ?? "").normalize("NFKC").trim().toLowerCase().replace(/[\s_.-]+/g, "");
}
function round22(n) {
  return Math.round(n * 100) / 100;
}
function signedComponentsMeters(fromLon, fromLat, toLon, toLat) {
  const meanLatRad = (fromLat + toLat) / 2 * Math.PI / 180;
  const dEast = (toLon - fromLon) * 111319.49 * Math.cos(meanLatRad);
  const dNorth = (toLat - fromLat) * 111319.49;
  return [dEast, dNorth];
}
function normalizeAnchorList(anchors, defaultRefCrs) {
  const out = [];
  for (let i = 0; i < anchors.length; i += 1) {
    const a = anchors[i];
    if (!a || typeof a !== "object") {
      throw new GeodoctorError("INVALID_ANCHOR", `\u7B2C ${i + 1} \u4E2A\u951A\u70B9\u4E0D\u662F\u5BF9\u8C61\u3002`);
    }
    const refLon = Number(a.refLon);
    const refLat = Number(a.refLat);
    if (!Number.isFinite(refLon) || !Number.isFinite(refLat)) {
      throw new GeodoctorError("INVALID_ANCHOR", `\u7B2C ${i + 1} \u4E2A\u951A\u70B9\u7F3A\u5C11\u5408\u6CD5\u7684 refLon / refLat \u6570\u503C\u3002`);
    }
    const rawRefCrs = a.refCrs ?? defaultRefCrs;
    const refCrs = normalizeCrsName(rawRefCrs);
    if (!refCrs || !isSupportedCrs(refCrs)) {
      throw new GeodoctorError("INVALID_CRS", `\u65E0\u6CD5\u8BC6\u522B\u7684\u951A\u70B9\u53C2\u8003\u5750\u6807\u7CFB\uFF1A${String(rawRefCrs)}`);
    }
    const [wLon, wLat] = toWgs84(refLon, refLat, refCrs);
    if (Math.abs(wLon) > 180 || Math.abs(wLat) > 90) {
      throw new GeodoctorError("INVALID_ANCHOR", `\u7B2C ${i + 1} \u4E2A\u951A\u70B9\u7ECF\u7EAC\u5EA6\u8D8A\u754C\uFF1A(${wLon}, ${wLat})`);
    }
    out.push({
      row: typeof a.row === "number" && Number.isInteger(a.row) ? a.row : null,
      label: typeof a.label === "string" && a.label.trim() !== "" ? a.label.trim() : null,
      refWgsLon: wLon,
      refWgsLat: wLat,
      refCrs
    });
  }
  return out;
}
function isUsableTargetRecord(r) {
  return Number.isFinite(r.lon) && Number.isFinite(r.lat) && r.lonKind !== "invalid" && r.latKind !== "invalid" && !(r.lon === 0 && r.lat === 0);
}
function detectIfProjectedTarget(records) {
  const usable = records.filter(isUsableTargetRecord);
  if (usable.length === 0) return false;
  const big = usable.filter((r) => Math.abs(r.lon) > 180 || Math.abs(r.lat) > 180);
  return big.length / usable.length >= 0.6;
}
function resolveCandidates(options, records, isProjected) {
  if (Array.isArray(options.candidates) && options.candidates.length > 0) {
    const out = [];
    for (const raw of options.candidates) {
      const id = normalizeCrsName(raw);
      if (!id) throw new GeodoctorError("INVALID_CRS", `\u65E0\u6CD5\u8BC6\u522B\u7684\u5019\u9009\u5750\u6807\u7CFB\uFF1A${String(raw)}`);
      if (!out.includes(id)) out.push(id);
    }
    return out;
  }
  if (isProjected) {
    const usable = records.filter(isUsableTargetRecord).map((r) => ({ lon: r.lon, lat: r.lat }));
    const hint = detectProjectedCrsHint(usable);
    const list = [];
    if (hint.suggestedCrs && !list.includes(hint.suggestedCrs)) list.push(hint.suggestedCrs);
    if (!list.includes("epsg3857")) list.push("epsg3857");
    return list;
  }
  return ["wgs84", "gcj02", "bd09"];
}
function pairTargetsWithAnchors(records, anchors, { isProjected, candidates, maxMatchDistanceMeters }) {
  const usable = records.filter(isUsableTargetRecord);
  const pairs = [];
  const usedMethod = /* @__PURE__ */ new Set();
  const byRow = new Map(usable.map((r) => [r.row, r]));
  const byLabel = /* @__PURE__ */ new Map();
  for (const r of usable) {
    const key = normLabel(r.label);
    if (key && !byLabel.has(key)) byLabel.set(key, r);
  }
  for (const anchor of anchors) {
    if (anchor.row !== null && byRow.has(anchor.row)) {
      pairs.push({ target: byRow.get(anchor.row), anchor, matchBy: "row" });
      usedMethod.add("row");
      continue;
    }
    if (anchor.label !== null) {
      const key = normLabel(anchor.label);
      if (key && byLabel.has(key)) {
        pairs.push({ target: byLabel.get(key), anchor, matchBy: "label" });
        usedMethod.add("label");
        continue;
      }
    }
    let bestTarget = null;
    let bestDist = Infinity;
    for (const r of usable) {
      for (const crs of candidates) {
        if (!canTransform(r.lon, r.lat, crs, isProjected)) continue;
        const [tLon, tLat] = toWgs84(r.lon, r.lat, crs);
        if (!Number.isFinite(tLon) || !Number.isFinite(tLat) || Math.abs(tLon) > 180 || Math.abs(tLat) > 90) continue;
        const d = haversineMeters(tLon, tLat, anchor.refWgsLon, anchor.refWgsLat);
        if (d < bestDist) {
          bestDist = d;
          bestTarget = r;
        }
      }
    }
    if (bestTarget && bestDist <= maxMatchDistanceMeters) {
      pairs.push({ target: bestTarget, anchor, matchBy: "nearest" });
      usedMethod.add("nearest");
    }
  }
  return { pairs, matchMethods: [...usedMethod] };
}
function canTransform(x, y, crs, isProjected) {
  if (isGeographic(crs)) {
    return !isProjected && Math.abs(x) <= 180 && Math.abs(y) <= 90;
  }
  if (crs === "epsg3857") {
    return Math.abs(x) <= 20037508342789244e-9 && Math.abs(y) <= 20037508342789244e-9;
  }
  return isValidProjectedRange(x, y, crs);
}
function buildAnchorInputsFromRef(refAnalysis, refNorm) {
  const refValid = refAnalysis.records.filter((r) => r.status === "valid");
  if (refValid.length === 0) {
    throw new GeodoctorError("EMPTY_REFERENCE", "\u53C2\u8003\u6587\u4EF6\u4E2D\u6CA1\u6709\u6709\u6548\u7684\u5750\u6807\u8BB0\u5F55\u3002");
  }
  return refValid.map((r) => {
    const [wLon, wLat] = toWgs84(r.lon, r.lat, refNorm);
    return {
      row: null,
      label: r.label && r.label.trim() !== "" ? r.label.trim() : null,
      refWgsLon: wLon,
      refWgsLat: wLat,
      refCrs: refNorm
    };
  });
}
function resolveRefCrs(defaultRefCrs) {
  const refNorm = normalizeCrsName(defaultRefCrs);
  if (!refNorm || !isSupportedCrs(refNorm)) {
    throw new GeodoctorError("INVALID_CRS", `\u65E0\u6CD5\u8BC6\u522B\u7684\u53C2\u8003\u6587\u4EF6\u5750\u6807\u7CFB\uFF1A${String(defaultRefCrs)}`);
  }
  return refNorm;
}
function buildLoadOpts(options) {
  return {
    lonColumn: options.lonColumn,
    latColumn: options.latColumn,
    sheet: options.sheet,
    header: options.header,
    headerRow: options.headerRow,
    delimiter: options.delimiter,
    encoding: options.encoding
  };
}
async function diagnoseCrsAsync(filePath, options = {}) {
  const defaultRefCrs = options.referenceCrs ?? "wgs84";
  const maxMatchDistanceMeters = typeof options.maxMatchDistanceMeters === "number" && Number.isFinite(options.maxMatchDistanceMeters) && options.maxMatchDistanceMeters > 0 ? options.maxMatchDistanceMeters : 2500;
  let anchorInputs = [];
  let referenceSource = null;
  if (Array.isArray(options.anchors) && options.anchors.length > 0) {
    anchorInputs = normalizeAnchorList(options.anchors, defaultRefCrs);
    referenceSource = "anchors";
  } else if (typeof options.referencePath === "string" && options.referencePath.trim() !== "") {
    const refNorm = resolveRefCrs(defaultRefCrs);
    const refAnalysis = await analyzeDatasetAsync(options.referencePath.trim(), { from: refNorm });
    anchorInputs = buildAnchorInputsFromRef(refAnalysis, refNorm);
    referenceSource = "reference_file";
  } else {
    throw new GeodoctorError(
      "ANCHORS_REQUIRED",
      "\u8BF7\u81F3\u5C11\u63D0\u4F9B anchors\uFF08\u63A7\u5236\u951A\u70B9\u5217\u8868\uFF09\u6216 referencePath\uFF08\u53C2\u8003\u56FE\u5C42/\u8868\u683C\u8DEF\u5F84\uFF09\u3002",
      '\u793A\u4F8B\uFF1Aanchors: [{ row: 2, refLon: 120.625, refLat: 31.3083 }] \u6216 referencePath: "ref_wgs84.csv"\u3002'
    );
  }
  const targetAnalysis = await analyzeDatasetAsync(filePath, buildLoadOpts(options));
  return runDiagnoseCore(targetAnalysis, anchorInputs, referenceSource, options, maxMatchDistanceMeters);
}
function runDiagnoseCore(targetAnalysis, anchorInputs, referenceSource, options, maxMatchDistanceMeters) {
  const isProjected = detectIfProjectedTarget(targetAnalysis.records);
  const candidates = resolveCandidates(options, targetAnalysis.records, isProjected);
  const { pairs, matchMethods } = pairTargetsWithAnchors(targetAnalysis.records, anchorInputs, {
    isProjected,
    candidates,
    maxMatchDistanceMeters
  });
  if (pairs.length === 0) {
    return {
      ok: false,
      verdict: "inconclusive",
      confidence: "low",
      recommendedFrom: null,
      matchedAnchors: 0,
      matchMethods: [],
      referenceSource,
      targetName: targetAnalysis.input.name,
      targetProjected: isProjected,
      summary: `\u672A\u80FD\u5C06\u4EFB\u4F55\u76EE\u6807\u70B9\u4E0E\u53C2\u8003\u951A\u70B9\u914D\u5BF9\uFF08\u9608\u503C ${maxMatchDistanceMeters} m\uFF09\u3002\u8BF7\u63D0\u4F9B row \u884C\u53F7\u3001\u4E00\u81F4\u7684 label \u7AD9\u70B9\u540D\uFF0C\u6216\u9002\u5F53\u653E\u5927 maxMatchDistanceMeters\u3002`,
      rankings: []
    };
  }
  const rankings = [];
  for (const crs of candidates) {
    const perAnchor = [];
    let sqSum = 0;
    let sum = 0;
    let maxD = 0;
    let sumE = 0;
    let sumN = 0;
    for (const pair of pairs) {
      if (!canTransform(pair.target.lon, pair.target.lat, crs, isProjected)) continue;
      const [tLon, tLat] = toWgs84(pair.target.lon, pair.target.lat, crs);
      if (!Number.isFinite(tLon) || !Number.isFinite(tLat) || Math.abs(tLon) > 180 || Math.abs(tLat) > 90) continue;
      const d = haversineMeters(tLon, tLat, pair.anchor.refWgsLon, pair.anchor.refWgsLat);
      const [dE, dN] = signedComponentsMeters(pair.anchor.refWgsLon, pair.anchor.refWgsLat, tLon, tLat);
      sqSum += d * d;
      sum += d;
      if (d > maxD) maxD = d;
      sumE += dE;
      sumN += dN;
      perAnchor.push({
        row: pair.target.row,
        label: pair.anchor.label ?? pair.target.label ?? "",
        matchBy: pair.matchBy,
        residualMeters: round22(d)
      });
    }
    if (perAnchor.length === 0) continue;
    rankings.push({
      crs,
      label: getCrsLabel(crs),
      matchedCount: perAnchor.length,
      rmseMeters: round22(Math.sqrt(sqSum / perAnchor.length)),
      meanMeters: round22(sum / perAnchor.length),
      maxMeters: round22(maxD),
      meanDeltaEastMeters: round22(sumE / perAnchor.length),
      meanDeltaNorthMeters: round22(sumN / perAnchor.length),
      perAnchor: perAnchor.slice(0, 20)
    });
  }
  rankings.sort((a, b) => a.rmseMeters - b.rmseMeters || a.meanMeters - b.meanMeters);
  if (rankings.length === 0) {
    return {
      ok: false,
      verdict: "inconclusive",
      confidence: "low",
      recommendedFrom: null,
      matchedAnchors: pairs.length,
      matchMethods,
      referenceSource,
      targetName: targetAnalysis.input.name,
      targetProjected: isProjected,
      summary: "\u6240\u6709\u5019\u9009\u5750\u6807\u7CFB\u5747\u65E0\u6CD5\u5728\u5408\u6CD5\u8303\u56F4\u5185\u8F6C\u6362\u5DF2\u914D\u5BF9\u7684\u6837\u70B9\uFF0C\u8BF7\u663E\u5F0F\u4F20\u5165 candidates \u5019\u9009\u5217\u8868\u3002",
      rankings: []
    };
  }
  const allOutsideChina = pairs.every((p2) => outOfChina(p2.anchor.refWgsLon, p2.anchor.refWgsLat));
  const best = rankings[0];
  const second = rankings[1] ?? null;
  let verdict = "inconclusive";
  let confidence = "low";
  let recommendedFrom = null;
  let mixedSubgroups = [];
  let summary = "";
  const topTwoAreWgsAndGcj = second !== null && (/* @__PURE__ */ new Set([best.crs, second.crs])).has("wgs84") && (/* @__PURE__ */ new Set([best.crs, second.crs])).has("gcj02") && Math.abs(second.rmseMeters - best.rmseMeters) < 1;
  const detectMixedSubgroups = () => {
    if (pairs.length < 3 || best.rmseMeters <= 100 || allOutsideChina) return null;
    const byCrs = /* @__PURE__ */ new Map();
    let matchedCount = 0;
    for (const pair of pairs) {
      let localBest = null;
      for (const crs of candidates) {
        if (!canTransform(pair.target.lon, pair.target.lat, crs, isProjected)) continue;
        const [tLon, tLat] = toWgs84(pair.target.lon, pair.target.lat, crs);
        if (!Number.isFinite(tLon) || !Number.isFinite(tLat) || Math.abs(tLon) > 180 || Math.abs(tLat) > 90) continue;
        const d = haversineMeters(tLon, tLat, pair.anchor.refWgsLon, pair.anchor.refWgsLat);
        if (!localBest || d < localBest.d) localBest = { crs, d };
      }
      if (localBest && localBest.d <= 25) {
        matchedCount += 1;
        if (!byCrs.has(localBest.crs)) byCrs.set(localBest.crs, { rows: [], sum: 0 });
        const bucket = byCrs.get(localBest.crs);
        bucket.rows.push(pair.target.row);
        bucket.sum += localBest.d;
      }
    }
    if (byCrs.size >= 2 && matchedCount / pairs.length >= 0.8) {
      return [...byCrs.entries()].map(([crs, info]) => ({
        crs,
        label: getCrsLabel(crs),
        count: info.rows.length,
        rows: info.rows.sort((a, b) => a - b),
        meanResidualMeters: round22(info.sum / info.rows.length)
      })).sort((a, b) => b.count - a.count);
    }
    return null;
  };
  if (allOutsideChina && topTwoAreWgsAndGcj) {
    verdict = "inconclusive";
    confidence = "low";
    recommendedFrom = null;
    summary = `\u5DF2\u914D\u5BF9 ${pairs.length} \u4E2A\u951A\u70B9\uFF0C\u4F46\u5168\u90E8\u4F4D\u4E8E\u4E2D\u56FD GCJ-02 \u504F\u79FB\u7C97\u77E9\u5F62\u4E4B\u5916\uFF1A\u5883\u5916\u533A\u57DF WGS84 \u4E0E GCJ-02 \u65E0\u504F\u79FB\u5DEE\u5F02\uFF08\u6B8B\u5DEE\u5747\u7EA6 ${best.rmseMeters} m\uFF09\uFF0C\u65E0\u6CD5\u4EC5\u9760\u951A\u70B9\u533A\u5206\u4E8C\u8005\uFF0C\u8BF7\u5411\u7528\u6237\u6838\u5B9E\u6570\u636E\u6765\u6E90\u3002`;
  } else if (best.rmseMeters <= 25 && (second === null || second.rmseMeters >= Math.max(100, best.rmseMeters * 5))) {
    verdict = "identified";
    confidence = "high";
    recommendedFrom = best.crs;
    summary = second ? `\u6570\u5B66\u53CD\u63A8\uFF08\u9AD8\u7F6E\u4FE1\u5EA6\uFF09\uFF1A\u6309 ${best.label} \u8F6C\u6362\u540E\u6B8B\u5DEE RMSE \u4EC5 ${best.rmseMeters} m\uFF08${best.matchedCount} \u4E2A\u951A\u70B9\uFF09\uFF0C\u6B21\u4F18\u5019\u9009 ${second.label} \u6B8B\u5DEE\u8FBE ${second.rmseMeters} m\uFF0C\u5F3A\u70C8\u6307\u5411 ${best.crs}\u3002` : `\u6570\u5B66\u53CD\u63A8\uFF08\u9AD8\u7F6E\u4FE1\u5EA6\uFF09\uFF1A\u6309 ${best.label} \u8F6C\u6362\u540E\u6B8B\u5DEE RMSE \u4EC5 ${best.rmseMeters} m\uFF08${best.matchedCount} \u4E2A\u951A\u70B9\uFF09\u3002`;
  } else if (best.rmseMeters <= 80 && (second === null || second.rmseMeters >= best.rmseMeters * 2.5)) {
    verdict = "identified";
    confidence = "medium";
    recommendedFrom = best.crs;
    summary = second ? `\u6570\u5B66\u53CD\u63A8\uFF08\u4E2D\u7F6E\u4FE1\u5EA6\uFF09\uFF1A\u6309 ${best.label} \u8F6C\u6362\u540E\u6B8B\u5DEE RMSE \u4E3A ${best.rmseMeters} m\uFF08\u6B21\u4F18 ${second.label} \u4E3A ${second.rmseMeters} m\uFF09\uFF0C\u503E\u5411 ${best.crs}\uFF0C\u5EFA\u8BAE\u7ED3\u5408\u6765\u6E90\u6838\u5B9E\u540E\u8F6C\u6362\u3002` : `\u6570\u5B66\u53CD\u63A8\uFF08\u4E2D\u7F6E\u4FE1\u5EA6\uFF09\uFF1A\u6309 ${best.label} \u8F6C\u6362\u540E\u6B8B\u5DEE RMSE \u4E3A ${best.rmseMeters} m\u3002`;
  } else {
    const subgroups = detectMixedSubgroups();
    if (subgroups) {
      verdict = "mixed_crs_suspected";
      confidence = "medium";
      recommendedFrom = null;
      mixedSubgroups = subgroups;
      const desc = subgroups.map((g) => `${g.label}\uFF08${g.count} \u70B9\uFF0C\u884C ${g.rows.slice(0, 8).join("\u3001")}\uFF0C\u5747\u5DEE ${g.meanResidualMeters} m\uFF09`).join("\uFF1B");
      summary = `\u68C0\u6D4B\u5230\u7591\u4F3C\u672A\u6807\u6CE8\u7684\u6DF7\u5408\u5750\u6807\u7CFB\u6C61\u67D3\uFF1A\u6574\u8868\u6309\u5355\u4E00\u5750\u6807\u7CFB\u8F6C\u6362 RMSE \u5747\u8FBE ${best.rmseMeters} m \u4EE5\u4E0A\uFF0C\u4F46\u5206\u6279\u5339\u914D\u8BEF\u5DEE\u6781\u4F4E\u2014\u2014${desc}\u3002\u5EFA\u8BAE\u5148\u5411\u6570\u636E\u63D0\u4F9B\u8005\u6838\u5B9E\u5404\u6279\u6765\u6E90\u6E20\u9053\uFF0C\u786E\u8BA4\u540E\u518D\u5728\u539F\u8868\u526F\u672C\u8865\u52A0\u300C\u5750\u6807\u7CFB\u300D\u5217\u5E76\u6309\u9010\u884C\u6A21\u5F0F\u4E00\u6B21\u7EDF\u4E00\u3002`;
    } else {
      verdict = "inconclusive";
      confidence = "low";
      recommendedFrom = null;
      summary = second ? `\u65E0\u6CD5\u9AD8\u7F6E\u4FE1\u5EA6\u5224\u5B9A\uFF1A\u6700\u4F18\u5019\u9009 ${best.label}\uFF08RMSE ${best.rmseMeters} m\uFF09\u4E0E\u6B21\u4F18 ${second.label}\uFF08RMSE ${second.rmseMeters} m\uFF09\u533A\u5206\u5EA6\u4E0D\u8DB3\u6216\u6B8B\u5DEE\u8FC7\u5927\uFF0C\u5EFA\u8BAE\u8865\u5145\u66F4\u591A\u7CBE\u786E\u63A7\u5236\u951A\u70B9\u6216\u6838\u5B9E\u6570\u636E\u6765\u6E90\u3002` : `\u65E0\u6CD5\u9AD8\u7F6E\u4FE1\u5EA6\u5224\u5B9A\uFF1A\u5019\u9009 ${best.label} \u7684\u6B8B\u5DEE RMSE \u4E3A ${best.rmseMeters} m\uFF0C\u8D85\u51FA\u9608\u503C\uFF0C\u8BF7\u68C0\u67E5\u951A\u70B9\u4F4D\u7F6E\u6216\u5019\u9009\u5750\u6807\u7CFB\u3002`;
    }
  }
  return {
    ok: true,
    verdict,
    confidence,
    recommendedFrom,
    matchedAnchors: pairs.length,
    matchMethods,
    referenceSource,
    targetName: targetAnalysis.input.name,
    targetProjected: isProjected,
    summary,
    rankings,
    mixedSubgroups
  };
}

// src/verify.js
import { existsSync as existsSync2, readFileSync as readFileSync2, statSync as statSync3 } from "node:fs";
import { basename as basename5, dirname, join as join2, resolve as resolve2 } from "node:path";
import { createHash as createHash3 } from "node:crypto";
function sha256Buffer(buffer) {
  return createHash3("sha256").update(buffer).digest("hex");
}
function resolveManifestPath(targetPath) {
  if (!targetPath || typeof targetPath !== "string" || targetPath.trim() === "") {
    throw new GeodoctorError("INVALID_INPUT", "\u8BF7\u63D0\u4F9B GeoDoctor \u8F93\u51FA\u76EE\u5F55\u6216 manifest.json \u8DEF\u5F84\u3002");
  }
  const abs = resolve2(targetPath.trim());
  if (!existsSync2(abs)) {
    throw new GeodoctorError("MANIFEST_NOT_FOUND", `\u627E\u4E0D\u5230\u8DEF\u5F84\uFF1A${abs}`, "\u8BF7\u786E\u8BA4\u6307\u5411 GeoDoctor \u8F93\u51FA\u76EE\u5F55\u6216\u5176\u4E2D\u7684 manifest.json\u3002");
  }
  const st = statSync3(abs);
  if (st.isDirectory()) {
    const candidate = join2(abs, "manifest.json");
    if (!existsSync2(candidate)) {
      throw new GeodoctorError("MANIFEST_NOT_FOUND", `\u76EE\u5F55\u4E2D\u7F3A\u5C11 manifest.json\uFF1A${abs}`, "\u8BF7\u9009\u62E9\u7531 geodoctor_convert \u751F\u6210\u7684\u8F93\u51FA\u76EE\u5F55\u3002");
    }
    return candidate;
  }
  return abs;
}
function verifyAuditBundle(targetPath) {
  const manifestPath = resolveManifestPath(targetPath);
  const manifestDir = dirname(manifestPath);
  let manifest;
  try {
    manifest = JSON.parse(readFileSync2(manifestPath, "utf8"));
  } catch (error) {
    throw new GeodoctorError("MANIFEST_INVALID", `manifest.json \u89E3\u6790\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`);
  }
  if (!manifest || typeof manifest !== "object" || manifest.tool !== "geodoctor" || !Array.isArray(manifest.outputs)) {
    throw new GeodoctorError("MANIFEST_INVALID", "manifest.json \u4E0D\u662F\u5408\u6CD5\u7684 GeoDoctor \u5BA1\u8BA1\u6E05\u5355\uFF08\u7F3A\u5C11 tool=geodoctor \u6216 outputs \u6570\u7EC4\uFF09\u3002");
  }
  const files = [];
  const mismatches = [];
  const missingFiles = [];
  for (const entry of manifest.outputs) {
    const rel = entry.relativePath ?? (typeof entry.path === "string" ? basename5(entry.path) : null);
    if (!rel) {
      missingFiles.push(entry.kind ?? "unknown");
      files.push({
        kind: entry.kind ?? "unknown",
        relativePath: "",
        status: "missing",
        expectedSha256: entry.sha256 ?? null,
        actualSha256: null,
        expectedBytes: entry.bytes ?? null,
        actualBytes: null
      });
      continue;
    }
    const localCandidate = join2(manifestDir, rel);
    const resolvedPath = existsSync2(localCandidate) ? localCandidate : entry.path && existsSync2(entry.path) ? entry.path : null;
    if (!resolvedPath) {
      missingFiles.push(rel);
      files.push({
        kind: entry.kind ?? "unknown",
        relativePath: rel,
        status: "missing",
        expectedSha256: entry.sha256 ?? null,
        actualSha256: null,
        expectedBytes: entry.bytes ?? null,
        actualBytes: null
      });
      continue;
    }
    const buf = readFileSync2(resolvedPath);
    const actualSha = sha256Buffer(buf);
    const actualBytes = buf.length;
    const shaOk = !entry.sha256 || actualSha === entry.sha256;
    const bytesOk = entry.bytes === null || entry.bytes === void 0 || actualBytes === entry.bytes;
    const ok = shaOk && bytesOk;
    if (!ok) mismatches.push(rel);
    files.push({
      kind: entry.kind ?? "unknown",
      relativePath: rel,
      status: ok ? "ok" : "mismatch",
      expectedSha256: entry.sha256 ?? null,
      actualSha256: actualSha,
      expectedBytes: entry.bytes ?? null,
      actualBytes
    });
  }
  const input = manifest.input ?? {};
  let inputStatus = "unavailable";
  let inputActualSha = null;
  if (input.path && existsSync2(input.path) && statSync3(input.path).isFile()) {
    inputActualSha = sha256Buffer(readFileSync2(input.path));
    inputStatus = !input.sha256 || inputActualSha === input.sha256 ? "verified" : "modified";
  }
  const passedCount = files.filter((f) => f.status === "ok").length;
  const checkedCount = files.length;
  let verdict;
  if (mismatches.length > 0 || inputStatus === "modified") {
    verdict = "tampered";
  } else if (missingFiles.length > 0) {
    verdict = "incomplete";
  } else {
    verdict = "verified";
  }
  return {
    ok: verdict === "verified",
    verdict,
    manifestPath,
    toolVersion: String(manifest.version ?? ""),
    inputCheck: {
      name: String(input.name ?? ""),
      status: inputStatus,
      expectedSha256: input.sha256 ?? null,
      actualSha256: inputActualSha
    },
    checkedCount,
    passedCount,
    mismatches,
    missingFiles,
    files
  };
}

// src/render-text.js
var SEV_TAG = { error: "[ERROR]", warning: "[WARN] ", info: "[INFO] " };
var VERDICT_TEXT = {
  ready: "\u901A\u8FC7\uFF08ready\uFF09\u2014 \u6765\u6E90\u5750\u6807\u7CFB\u5DF2\u786E\u5B9A\uFF0C\u53EF\u8FDB\u5165\u8F6C\u6362",
  needs_confirmation: "\u9700\u786E\u8BA4\u6765\u6E90\u5750\u6807\u7CFB\uFF08needs_confirmation\uFF09\u2014 \u5148\u5411\u7528\u6237\u786E\u8BA4\u6765\u6E90\uFF0C\u518D\u8F6C\u6362",
  blocked: "\u672A\u901A\u8FC7\uFF08blocked\uFF09\u2014 \u5B58\u5728\u963B\u65AD\u6027\u95EE\u9898\uFF0C\u5148\u4FEE\u6B63\u6570\u636E\u6216\u53C2\u6570"
};
function label(crs) {
  return getCrsLabel(crs);
}
function rowsText(issue) {
  const parts = [];
  if (issue.row !== void 0 && issue.row !== null) parts.push(`\u7B2C ${issue.row} \u884C`);
  if (Array.isArray(issue.rows) && issue.rows.length > 0) {
    parts.push(issue.rows.slice(0, 10).map((r) => `\u7B2C ${r} \u884C`).join("\u3001") + (issue.rows.length > 10 ? ` \u7B49 ${issue.rows.length} \u884C` : ""));
  }
  return parts.join("\uFF1B");
}
function renderInspectText(summary) {
  const { input, mapping, crs, stats } = summary;
  const lines = [];
  lines.push(`GeoDoctor \u4F53\u68C0\u62A5\u544A \xB7 ${input.name}\uFF08${String(input.format).toUpperCase()}\uFF0C${input.rows} \u6761\u8BB0\u5F55\uFF0C${input.bytes} \u5B57\u8282\uFF09`);
  if (summary.verdict === "ready" && (stats.errorRows ?? 0) > 0) {
    lines.push(`\u7ED3\u8BBA\uFF1A\u53EF\u8F6C\u6362\uFF08ready\uFF09\u2014 \u6765\u6E90\u5750\u6807\u7CFB\u5DF2\u786E\u5B9A\uFF1B${stats.errorRows} \u884C\u65E0\u6548\u5750\u6807\u5C06\u5728\u8F6C\u6362\u65F6\u88AB\u5254\u9664\uFF08\u89C1\u4E0B\u65B9\u95EE\u9898\u6E05\u5355\uFF09`);
  } else {
    lines.push(`\u7ED3\u8BBA\uFF1A${VERDICT_TEXT[summary.verdict] ?? summary.verdict}`);
  }
  if (mapping.kind === "table") {
    const parts = [`\u7ECF\u5EA6=\u300C${mapping.lon.name}\u300D(${mapping.lon.index})`, `\u7EAC\u5EA6=\u300C${mapping.lat.name}\u300D(${mapping.lat.index})`];
    if (mapping.crsColumn) parts.push(`\u5750\u6807\u7CFB\u5217=\u300C${mapping.crsColumn}\u300D`);
    if (mapping.label) parts.push(`\u6807\u7B7E\u5217=\u300C${mapping.label}\u300D`);
    lines.push(`\u5217\u6620\u5C04\uFF1A${parts.join("\uFF0C")}${mapping.swapped ? "\uFF08\u5DF2\u4FEE\u6B63\u53CD\u5E8F\uFF09" : ""}`);
  } else {
    lines.push(`\u51E0\u4F55\uFF1A${mapping.featureCount} \u4E2A\u8981\u7D20 / ${mapping.positionCount} \u4E2A\u5750\u6807\u4F4D\u7F6E\uFF08${(mapping.geometryTypes ?? []).join("\u3001")}\uFF09`);
  }
  lines.push(
    `\u7EDF\u8BA1\uFF1A\u6709\u6548 ${stats.validRows}/${stats.totalRows}\uFF0C\u65E0\u6548 ${stats.errorRows}\uFF1B\u5EA6\u5206\u79D2 ${stats.dmsNormalized}\uFF1B\u53CD\u5E8F\u4FEE\u6B63 ${stats.swappedFixed ? "\u662F" : "\u5426"}\uFF1B\u4F4E\u7CBE\u5EA6 ${stats.lowPrecisionRows}\uFF1B\u91CD\u590D\u7EC4 ${stats.duplicateGroups}\uFF1B\u4E2D\u56FD\u8303\u56F4\u5916 ${stats.outsideChinaRows}`
  );
  const sourceText = (crs.sources ?? []).map((s) => `${label(s)}=${stats.crsCounts?.[s] ?? "?"}`).join("\uFF0C");
  lines.push(`\u6765\u6E90\u5750\u6807\u7CFB\uFF1A${sourceText || "\u672A\u77E5"}\uFF08\u89E3\u6790\u65B9\u5F0F\uFF1A${crs.resolution}\uFF09`);
  if (summary.issues?.length) {
    lines.push("");
    lines.push(`\u95EE\u9898\u4E0E\u63D0\u793A\uFF08${summary.issues.length}${summary.issuesTruncated ? "+" : ""}\uFF09\uFF1A`);
    for (const issue of summary.issues) {
      const where = rowsText(issue);
      lines.push(`  ${SEV_TAG[issue.severity] ?? "[INFO] "} ${issue.code}${where ? ` \xB7 ${where}` : ""}\uFF1A${issue.message}`);
    }
    if (summary.issuesTruncated) lines.push("  \u2026\uFF08\u95EE\u9898\u8F83\u591A\uFF0C\u5DF2\u622A\u65AD\uFF09");
  }
  if (crs.hypotheses?.length) {
    lines.push("");
    lines.push("\u6765\u6E90\u5750\u6807\u7CFB\u5047\u8BBE\uFF08\u82E5\u6309\u8BE5\u6765\u6E90\u8F6C\u6362\u4E3A WGS84 \u7684\u4F4D\u79FB\uFF09\uFF1A");
    for (const h of crs.hypotheses) {
      lines.push(`  - ${label(h.from)}\uFF1A\u5E73\u5747 ${h.meanShiftMeters.toFixed(1)} m / \u6700\u5927 ${h.maxShiftMeters.toFixed(1)} m \u2014 ${h.note}`);
    }
  }
  if (crs.questionForUser) {
    lines.push(`\u9700\u8981\u95EE\u7528\u6237\u7684\u95EE\u9898\uFF1A${crs.questionForUser}`);
  }
  if (summary.nextSteps?.length) {
    lines.push("");
    lines.push("\u4E0B\u4E00\u6B65\uFF1A");
    for (const step of summary.nextSteps) lines.push(`  - ${step}`);
  }
  const leak = summary.scienceAudit?.leakage;
  if (leak?.riskLevel === "high") {
    lines.push("");
    lines.push(`\u79D1\u7814\u63D0\u9192\uFF1A${leak.summary}`);
  }
  if (summary.verdict === "needs_confirmation") {
    lines.push("");
    lines.push("\u56DE\u590D\u8981\u6C42\uFF08\u6E10\u8FDB\u5F0F\u62AB\u9732\uFF09\uFF1A\u8BF7\u5148\u7528 1\u20132 \u53E5\u7ED3\u8BBA + \u7B80\u6D01\u4F4D\u79FB\u8868\u5411\u7528\u6237\u63D0\u51FA\u4E0A\u8FF0\u552F\u4E00\u786E\u8BA4\u95EE\u9898\uFF1B\u786E\u8BA4\u6765\u6E90\u5750\u6807\u7CFB\u524D\uFF0C\u4E0D\u8981\u64C5\u81EA\u8C03\u7528 geodoctor_convert \u843D\u76D8\uFF0C\u4E5F\u4E0D\u8981\u751F\u6210\u957F\u7BC7 Word/PDF \u590D\u6838\u62A5\u544A\u3002");
  }
  return lines.join("\n");
}
function renderConvertText(result) {
  const lines = [];
  lines.push(`GeoDoctor \u8F6C\u6362${result.dryRun ? "\u9884\u89C8\uFF08dry-run\uFF0C\u672A\u5199\u6587\u4EF6\uFF09" : "\u5B8C\u6210"}`);
  const fromText = result.from === "per-row" ? "\u9010\u884C\u6765\u6E90\uFF08\u6309\u884C\u5206\u522B\u8F6C\u6362\uFF09" : label(result.from);
  lines.push(`\u5750\u6807\u7CFB\uFF1A${fromText} \u2192 ${label(result.to)}`);
  lines.push(`\u7EB3\u5165 ${result.stats.convertedRows} \u6761\u6709\u6548\u6837\u70B9\uFF0C\u5254\u9664 ${result.excluded.length}${result.excludedRowsTruncated ? "+" : ""} \u884C`);
  lines.push(`\u6C34\u5E73\u4F4D\u79FB\uFF1A\u5E73\u5747 ${result.shift.meanMeters.toFixed(2)} m / \u6700\u5927 ${result.shift.maxMeters.toFixed(2)} m`);
  if (result.excluded.length > 0) {
    lines.push("\u88AB\u5254\u9664\u7684\u884C\uFF1A");
    for (const ex of result.excluded.slice(0, 20)) lines.push(`  - \u7B2C ${ex.row} \u884C\uFF1A${ex.codes.join("\u3001")}`);
    if (result.excluded.length > 20) lines.push(`  \u2026 \u5171 ${result.excluded.length} \u884C`);
  }
  lines.push("");
  lines.push(result.dryRun ? "\u8BA1\u5212\u8F93\u51FA\u7684\u6587\u4EF6\uFF1A" : "\u8F93\u51FA\u6587\u4EF6\uFF1A");
  for (const out of result.outputs) lines.push(`  - [${out.kind}] ${out.path}${out.bytes ? `\uFF08${out.bytes} \u5B57\u8282\uFF09` : ""}`);
  lines.push("");
  lines.push("\u6570\u636E\u9884\u5904\u7406\u8BF4\u660E\uFF08\u53EF\u5199\u5165\u8BBA\u6587\u65B9\u6CD5/\u9644\u5F55\uFF09\uFF1A");
  lines.push(`  ${result.methodText}`);
  if (result.warnings?.length) {
    lines.push("");
    lines.push("\u63D0\u9192\uFF1A");
    for (const w of result.warnings) lines.push(`  - ${w}`);
  }
  return lines.join("\n");
}
var DIAGNOSE_VERDICT_TEXT = {
  identified: "\u5DF2\u9501\u5B9A\u6765\u6E90\uFF08identified\uFF09",
  mixed_crs_suspected: "\u7591\u4F3C\u6DF7\u5408\u5750\u6807\u7CFB\u6C61\u67D3\uFF08mixed_crs_suspected\uFF09\u2014 \u4E25\u7981\u6574\u8868\u6309\u5355\u4E00\u6765\u6E90\u8F6C\u6362",
  inconclusive: "\u65E0\u6CD5\u9AD8\u7F6E\u4FE1\u5EA6\u5224\u5B9A\uFF08inconclusive\uFF09\u2014 \u5EFA\u8BAE\u8865\u5145\u951A\u70B9\u6216\u6838\u5B9E\u6765\u6E90"
};
function renderDiagnoseText(result) {
  const lines = [];
  lines.push(`GeoDoctor \u5750\u6807\u7CFB\u53CD\u63A8 \xB7 ${result.targetName ?? ""}`);
  lines.push(`\u7ED3\u8BBA\uFF1A${DIAGNOSE_VERDICT_TEXT[result.verdict] ?? result.verdict}\uFF08\u7F6E\u4FE1\u5EA6\uFF1A${result.confidence}\uFF0C\u914D\u5BF9\u951A\u70B9\uFF1A${result.matchedAnchors}\uFF09`);
  lines.push(`\u6458\u8981\uFF1A${result.summary}`);
  if (Array.isArray(result.rankings) && result.rankings.length > 0) {
    lines.push("");
    lines.push("\u5019\u9009\u5750\u6807\u7CFB\u6B8B\u5DEE\u5BF9\u6BD4\uFF08\u6309 RMSE \u5347\u5E8F\uFF09\uFF1A");
    for (const r of result.rankings) {
      lines.push(`  - ${r.label}\uFF1ARMSE ${r.rmseMeters.toFixed(2)} m / \u5747\u503C ${r.meanMeters.toFixed(2)} m / \u6700\u5927 ${r.maxMeters.toFixed(2)} m\uFF08${r.matchedCount} \u70B9\uFF0C\u0394E=${r.meanDeltaEastMeters.toFixed(1)}m \u0394N=${r.meanDeltaNorthMeters.toFixed(1)}m\uFF09`);
    }
  }
  if (Array.isArray(result.mixedSubgroups) && result.mixedSubgroups.length > 0) {
    lines.push("");
    lines.push("\u7591\u4F3C\u6DF7\u5408\u5750\u6807\u7CFB\u5B50\u7FA4\uFF1A");
    for (const g of result.mixedSubgroups) {
      lines.push(`  - ${g.label}\uFF1A${g.count} \u70B9\uFF08\u884C ${g.rows.slice(0, 12).join("\u3001")}\uFF09\uFF0C\u5747\u5DEE ${g.meanResidualMeters.toFixed(2)} m`);
    }
  }
  if (result.verdict === "mixed_crs_suspected") {
    lines.push("");
    lines.push("\u4E0B\u4E00\u6B65\uFF1A\u4E25\u7981\u6574\u8868\u6309\u5355\u4E00\u5750\u6807\u7CFB\u8F6C\u6362\u3002\u5148\u5411\u7528\u6237\u5C55\u793A\u5404\u5B50\u7FA4\u6D89\u53CA\u7684\u884C\u53F7\u4E0E\u53CD\u63A8\u6765\u6E90\uFF0C\u63D0\u9192\u5176\u5411\u6570\u636E\u63D0\u4F9B\u8005\u6838\u5B9E\u6765\u6E90\u6E20\u9053\uFF1B\u786E\u8BA4\u540E\u518D\u8865\u52A0\u300C\u5750\u6807\u7CFB\u300D\u5217\u5E76\u9010\u884C\u8F6C\u6362\u3002");
  }
  return lines.join("\n");
}
function renderVerifyText(result) {
  const lines = [];
  const verdictMap = {
    verified: "\u901A\u8FC7\uFF08verified\uFF09\u2014 \u6240\u6709\u8F93\u51FA\u6587\u4EF6\u54C8\u5E0C\u4E0E manifest \u4E00\u81F4",
    tampered: "\u5F02\u5E38\uFF08tampered\uFF09\u2014 \u68C0\u6D4B\u5230\u6587\u4EF6\u88AB\u4FEE\u6539\u6216\u6821\u9A8C\u503C\u4E0D\u5339\u914D",
    incomplete: "\u4E0D\u5B8C\u6574\uFF08incomplete\uFF09\u2014 \u5B58\u5728\u7F3A\u5931\u7684\u8F93\u51FA\u6587\u4EF6"
  };
  lines.push(`GeoDoctor \u5B8C\u6574\u6027\u6838\u9A8C \xB7 ${result.manifestPath}`);
  lines.push(`\u7ED3\u8BBA\uFF1A${verdictMap[result.verdict] ?? result.verdict}`);
  lines.push(`\u68C0\u67E5\u7ED3\u679C\uFF1A${result.passedCount}/${result.checkedCount} \u4E2A\u8F93\u51FA\u6587\u4EF6\u901A\u8FC7\uFF1B\u539F\u59CB\u6587\u4EF6\u72B6\u6001\uFF1A${result.inputCheck?.status ?? "unavailable"}`);
  if (result.mismatches?.length) lines.push(`\u54C8\u5E0C\u4E0D\u4E00\u81F4\uFF1A${result.mismatches.join("\u3001")}`);
  if (result.missingFiles?.length) lines.push(`\u7F3A\u5931\u6587\u4EF6\uFF1A${result.missingFiles.join("\u3001")}`);
  return lines.join("\n");
}

// src/skill-provider.js
import { readFile } from "node:fs/promises";
import { join as join3 } from "node:path";
import { fileURLToPath } from "node:url";
var SKILLS_ROOT = fileURLToPath(new URL("../skills/", import.meta.url));
var PROVIDER_NAME = "geodoctor";
var GEODOCTOR_SKILL_NAME = "geodoctor";
var INVOCATION = Object.freeze({ modelInvocable: true, userInvocable: true });
var BUNDLED_RANK = 500;
function parseSkillFrontmatter(text) {
  const normalized = String(text).replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  if (lines[0] !== "---") throw new Error("SKILL.md \u7F3A\u5C11 YAML frontmatter\uFF08\u9996\u884C\u5E94\u4E3A ---\uFF09");
  let end = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i] === "---" || lines[i] === "...") {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("SKILL.md \u7684 frontmatter \u6CA1\u6709\u95ED\u5408\u7684 ---");
  const meta = {};
  for (const line of lines.slice(1, end)) {
    if (line.trim() === "" || line.trim().startsWith("#")) continue;
    const m = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!m) continue;
    let value = m[2].trim();
    if (value.startsWith('"') && value.endsWith('"') || value.startsWith("'") && value.endsWith("'")) {
      value = value.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'");
    }
    meta[m[1]] = value;
  }
  const body = lines.slice(end + 1).join("\n").trim();
  return { meta, body };
}
function buildSummary(parsed, directory, file) {
  const skillName = parsed.meta.name;
  const description = parsed.meta.description;
  if (!skillName || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skillName)) {
    throw new Error(`SKILL.md \u7F3A\u5C11\u5408\u6CD5\u7684 name\uFF08kebab-case\uFF09\uFF0C\u6536\u5230\uFF1A${JSON.stringify(skillName)}`);
  }
  if (!description) throw new Error("SKILL.md \u7F3A\u5C11 description");
  return {
    name: skillName,
    description,
    ...parsed.meta.whenToUse ? { whenToUse: parsed.meta.whenToUse } : {},
    invocation: INVOCATION,
    provider: PROVIDER_NAME,
    source: "bundled",
    resourceBase: { kind: "directory", path: directory },
    path: file
  };
}
var GeodoctorSkillProvider = class {
  constructor(rootDir = SKILLS_ROOT) {
    this.name = PROVIDER_NAME;
    this.rootDir = rootDir;
  }
  /** @param {{ signal?: AbortSignal }} [options] */
  async list(options = {}) {
    const directory = join3(this.rootDir, GEODOCTOR_SKILL_NAME);
    const file = join3(directory, "SKILL.md");
    const text = await readFile(file, { encoding: "utf8", signal: options.signal });
    const parsed = parseSkillFrontmatter(text);
    return [
      {
        ...buildSummary(parsed, directory, file),
        rank: BUNDLED_RANK,
        locator: { file, directory }
      }
    ];
  }
  /**
   * @param {{ locator?: { file?: string, directory?: string } }} candidate
   * @param {{ signal?: AbortSignal }} [options]
   */
  async get(candidate, options = {}) {
    const locator = candidate?.locator ?? {};
    const directory = locator.directory ?? join3(this.rootDir, GEODOCTOR_SKILL_NAME);
    const file = locator.file ?? join3(directory, "SKILL.md");
    const text = await readFile(file, { encoding: "utf8", signal: options.signal });
    const parsed = parseSkillFrontmatter(text);
    return {
      ...buildSummary(parsed, directory, file),
      content: parsed.body
    };
  }
};

// index.js
var name = "geodoctor";
var inject = ["tools", "skills"];
var Config = Schema.object({
  defaultOutputCrs: Schema.union([...CRS_IDS]).default("wgs84").description("geodoctor_convert \u672A\u6307\u5B9A to \u65F6\u4F7F\u7528\u7684\u76EE\u6807\u5750\u6807\u7CFB\u3002"),
  outputDirName: Schema.string().default("geodoctor-out").description("\u672A\u6307\u5B9A outDir \u65F6\uFF0C\u76F8\u5BF9\u5F53\u524D\u5DE5\u4F5C\u76EE\u5F55\u7684\u8F93\u51FA\u76EE\u5F55\u540D\u3002"),
  maxIssuesInResult: Schema.number().min(1).max(500).default(60).description("geodoctor_inspect \u8FD4\u56DE\u7ED9\u6A21\u578B\u7684\u95EE\u9898\u6761\u6570\u4E0A\u9650\u3002")
});
var DEFAULTS = Object.freeze({ defaultOutputCrs: "wgs84", outputDirName: "geodoctor-out", maxIssuesInResult: 60 });
var nullableString = { oneOf: [{ type: "string" }, { type: "null" }] };
var nullableNumber = { oneOf: [{ type: "number" }, { type: "null" }] };
var INSPECT_OUTPUT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    verdict: { type: "string", enum: ["ready", "needs_confirmation", "blocked"], required: true },
    input: { type: "object", additionalProperties: true, required: true },
    mapping: { type: "object", additionalProperties: true, required: true },
    crs: { type: "object", additionalProperties: true, required: true },
    stats: { type: "object", additionalProperties: true, required: true },
    scienceAudit: { oneOf: [{ type: "object", additionalProperties: true }, { type: "null" }], required: true },
    issueCounts: { type: "object", additionalProperties: true, required: true },
    issueTotal: { type: "number", required: true },
    issues: { type: "array", required: true, items: { type: "object", additionalProperties: true } },
    issuesTruncated: { type: "boolean", required: true },
    excludedRows: { type: "array", required: true, items: { type: "object", additionalProperties: true } },
    excludedRowsTruncated: { type: "boolean", required: true },
    nextSteps: { type: "array", required: true, items: { type: "string" } }
  }
};
var DIAGNOSE_OUTPUT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    ok: { type: "boolean", required: true },
    verdict: { type: "string", enum: ["identified", "mixed_crs_suspected", "inconclusive"], required: true },
    confidence: { type: "string", enum: ["high", "medium", "low"], required: true },
    recommendedFrom: { ...nullableString, required: true },
    matchedAnchors: { type: "number", required: true },
    matchMethods: { type: "array", required: true, items: { type: "string" } },
    referenceSource: { type: "string", required: true },
    targetName: { type: "string", required: true },
    targetProjected: { type: "boolean", required: true },
    summary: { type: "string", required: true },
    rankings: { type: "array", required: true, items: { type: "object", additionalProperties: true } },
    mixedSubgroups: { type: "array", required: true, items: { type: "object", additionalProperties: true } }
  }
};
var VERIFY_OUTPUT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    ok: { type: "boolean", required: true },
    verdict: { type: "string", enum: ["verified", "tampered", "incomplete"], required: true },
    manifestPath: { type: "string", required: true },
    toolVersion: { type: "string", required: true },
    inputCheck: { type: "object", additionalProperties: true, required: true },
    checkedCount: { type: "number", required: true },
    passedCount: { type: "number", required: true },
    mismatches: { type: "array", required: true, items: { type: "string" } },
    missingFiles: { type: "array", required: true, items: { type: "string" } },
    files: { type: "array", required: true, items: { type: "object", additionalProperties: true } }
  }
};
var CONVERT_OUTPUT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    ok: { type: "boolean", required: true },
    dryRun: { type: "boolean", required: true },
    verdict: { type: "string", required: true },
    from: { ...nullableString, required: true },
    to: { type: "string", required: true },
    outDir: { type: "string", required: true },
    stats: { type: "object", additionalProperties: true, required: true },
    shift: {
      type: "object",
      additionalProperties: false,
      required: true,
      properties: {
        meanMeters: { type: "number", required: true },
        maxMeters: { type: "number", required: true },
        convertedRows: { type: "number", required: true }
      }
    },
    excluded: {
      type: "array",
      required: true,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          row: { type: "number", required: true },
          codes: { type: "array", required: true, items: { type: "string" } }
        }
      }
    },
    excludedRowsTruncated: { type: "boolean", required: true },
    outputs: {
      type: "array",
      required: true,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          kind: { type: "string", required: true },
          path: { type: "string", required: true },
          relativePath: { type: "string" },
          written: { type: "boolean", required: true },
          bytes: { ...nullableNumber, required: true },
          sha256: { ...nullableString, required: true }
        }
      }
    },
    reportPath: { ...nullableString, required: true },
    manifestPath: { ...nullableString, required: true },
    methodText: { type: "string", required: true },
    warnings: { type: "array", required: true, items: { type: "string" } }
  }
};
function resolveCwd(exec) {
  return exec?.agent?.session?.header?.cwd ?? process.cwd();
}
function resolveFromCwd(inputPath, cwd) {
  const raw = cleanInputPath(inputPath);
  return isAbsolute(raw) ? raw : resolve3(cwd, raw);
}
function throwIfAborted(exec) {
  if (exec?.signal?.aborted) {
    const error = new Error("GeoDoctor \u8C03\u7528\u5DF2\u53D6\u6D88");
    error.name = "AbortError";
    throw error;
  }
}
function apply(ctx, config = {}) {
  const settings = { ...DEFAULTS, ...config ?? {} };
  if (!CRS_IDS.includes(settings.defaultOutputCrs)) settings.defaultOutputCrs = "wgs84";
  if (!Number.isFinite(settings.maxIssuesInResult) || settings.maxIssuesInResult < 1) settings.maxIssuesInResult = DEFAULTS.maxIssuesInResult;
  ctx.tools.register(
    defineTool({
      name: "geodoctor_inspect",
      description: "\u4F53\u68C0\u79D1\u7814\u7A7A\u95F4\u6570\u636E\uFF08\u53EA\u8BFB\uFF0C\u4E0D\u5199\u6587\u4EF6\uFF09\u3002\u652F\u6301 CSV/TSV/XLSX\uFF08\u81EA\u52A8\u8DF3\u8FC7\u5C01\u9762\u9875\uFF09/GeoJSON/KML/GPX/Shapefile(.zip)\uFF1A\u81EA\u52A8\u62C6\u89E3\u5408\u5E76\u5750\u6807\u5217\u4E0E WKT/EWKT\uFF0C\u68C0\u6D4B\u53CD\u5E8F\u3001\u6295\u5F71\u5E26\u53F7\u4E0E\u6D4B\u7ED8 X/Y \u8F74\u5E8F\u3001\u76F8\u7B49\u5750\u6807\u3001\u7701\u4F1A\u8D28\u5FC3\u5360\u4F4D\u3001\u5C40\u5730\u79BB\u7FA4\u70B9\u3001\u4F4E\u7CBE\u5EA6\u3001\u91CD\u590D\u70B9\uFF1B\u652F\u6301 WGS84/CGCS2000/GCJ-02/BD-09/EPSG:3857 \u53CA CGCS2000 3\xB0/6\xB0 \u9AD8\u65AF-\u514B\u5415\u683C\u4E0E WGS84 UTM\uFF1B\u5E76\u8FD4\u56DE\u5EFA\u6A21\u524D\u7A7A\u95F4\u79D1\u5B66\u5BA1\u8BA1\uFF08\u6295\u5F71\u7578\u53D8/\u6700\u4F18\u6295\u5F71/Clark-Evans \u805A\u96C6\u5EA6/GeoAI \u7A7A\u95F4\u6CC4\u9732\uFF09\u3002\u7528\u6237\u7ED9\u51FA\u5750\u6807\u6587\u4EF6\u6216\u62B1\u6028\u70B9\u4F4D\u504F\u79FB\u65F6\uFF0C\u5148\u8C03\u7528\u672C\u5DE5\u5177\u3002",
      parameters: {
        path: { type: "string", required: true, description: "\u6570\u636E\u6587\u4EF6\u8DEF\u5F84\uFF08CSV/TSV/TXT/XLSX/GeoJSON/KML/GPX/Shapefile .zip\uFF09\uFF1B\u53EF\u4E3A\u7EDD\u5BF9\u8DEF\u5F84\u6216\u76F8\u5BF9\u5F53\u524D\u5DE5\u4F5C\u76EE\u5F55\u8DEF\u5F84\u3002" },
        from: { type: "string", description: "\u5DF2\u786E\u8BA4\u7684\u6765\u6E90\u5750\u6807\u7CFB\uFF1Awgs84 | cgcs2000 | gcj02 | bd09 | epsg3857\uFF0C\u6216 CGCS2000 \u9AD8\u65AF-\u514B\u5415\u683C / UTM EPSG\uFF08\u5982 epsg:4528 / epsg:32650\uFF09\u3002\u7528\u6237\u6CA1\u6709\u8BF4\u660E\u6765\u6E90\u65F6\u4E0D\u8981\u586B\u5199\u3002" },
        lonColumn: { type: "string", description: "\u7ECF\u5EA6\u5217\uFF1A\u5217\u540D\u6216 0 \u8D77\u59CB\u7684\u5217\u5E8F\u53F7\uFF1B\u7F3A\u7701\u81EA\u52A8\u8BC6\u522B\u3002" },
        latColumn: { type: "string", description: "\u7EAC\u5EA6\u5217\uFF1A\u5217\u540D\u6216 0 \u8D77\u59CB\u7684\u5217\u5E8F\u53F7\uFF1B\u7F3A\u7701\u81EA\u52A8\u8BC6\u522B\u3002" },
        sheet: { type: "string", description: "Excel \u5DE5\u4F5C\u8868\u540D\u79F0\u6216 0 \u8D77\u59CB\u7684\u5E8F\u53F7\uFF1B\u7F3A\u7701\u8BFB\u53D6\u7B2C\u4E00\u4E2A\u5DE5\u4F5C\u8868\u3002" },
        header: { type: "boolean", description: "\u9996\u884C\u662F\u5426\u4E3A\u8868\u5934\uFF1B\u7F3A\u7701\u81EA\u52A8\u5224\u65AD\u3002" },
        headerRow: { type: "integer", description: "\u8868\u5934\u6240\u5728\u884C\uFF08\u4ECE 1 \u5F00\u59CB\uFF09\uFF1B\u7528\u4E8E\u4E0A\u65B9\u6709\u6807\u9898\u884C\u6216\u4E24\u884C\u8868\u5934\u7684\u8868\u683C\uFF08CSV \u4E0D\u8BA1\u7A7A\u884C\uFF09\u3002" },
        delimiter: { type: "string", description: "CSV \u5206\u9694\u7B26\uFF08\u5355\u4E2A\u5B57\u7B26\uFF0C\u5236\u8868\u7B26\u5199 tab\uFF09\uFF1B\u7F3A\u7701\u81EA\u52A8\u55C5\u63A2\u3002" },
        region: { type: "string", enum: ["auto", "china", "global"], description: "\u4E2D\u56FD\u8303\u56F4\u5408\u7406\u6027\u63D0\u9192\u7684\u6A21\u5F0F\uFF0C\u9ED8\u8BA4 auto\u3002" }
      },
      output: {
        schema: INSPECT_OUTPUT_SCHEMA,
        render: (_args, value) => [{ type: "text", text: renderInspectText(value) }]
      },
      isConcurrencySafe: () => true,
      async execute(args, exec) {
        throwIfAborted(exec);
        const cwd = resolveCwd(exec);
        const inputPath = resolveFromCwd(args.path, cwd);
        const analysis = await analyzeDatasetAsync(inputPath, {
          from: args.from,
          lonColumn: args.lonColumn,
          latColumn: args.latColumn,
          sheet: args.sheet,
          header: args.header,
          headerRow: args.headerRow,
          delimiter: args.delimiter,
          region: args.region
        });
        throwIfAborted(exec);
        return toPublicSummary(analysis, { maxIssues: settings.maxIssuesInResult });
      },
      presentCall(args) {
        return { card: "generic", title: `GeoDoctor \u4F53\u68C0 \xB7 ${basename6(cleanInputPath(args.path))}`, rawInput: cleanInputPath(args.path) };
      }
    })
  );
  ctx.tools.register(
    defineTool({
      name: "geodoctor_diagnose_crs",
      description: "\u5927\u5730\u6D4B\u91CF\u9006\u95EE\u9898\u53CD\u63A8\u5750\u6807\u7CFB\uFF08\u53EA\u8BFB\uFF09\u3002\u5F53 geodoctor_inspect \u8FD4\u56DE needs_confirmation \u4E14\u7528\u6237\u4E0D\u786E\u5B9A/\u5FD8\u8BB0\u6765\u6E90\uFF0C\u6216\u6000\u7591\u8868\u5185\u6DF7\u7528\u4E86\u672A\u6807\u6CE8\u7684\u591A\u79CD\u5750\u6807\u7CFB\u65F6\u8C03\u7528\uFF1A\u63D0\u4F9B 1\u2013N \u4E2A\u5DF2\u77E5\u5730\u6807\u951A\u70B9\uFF08anchors\uFF09\u6216\u4E00\u4EFD\u540C\u533A\u57DF\u53C2\u8003\u6587\u4EF6\uFF08referencePath\uFF09\uFF0C\u8BA1\u7B97\u5404\u5019\u9009 CRS \u7684\u6B8B\u5DEE RMSE \u4E0E\u7CFB\u7EDF\u504F\u79FB\uFF0C\u8F93\u51FA identified / mixed_crs_suspected / inconclusive \u4E0E\u7F6E\u4FE1\u5EA6\u5206\u7EA7\u3002",
      parameters: {
        path: { type: "string", required: true, description: "\u5F85\u8BCA\u65AD\u7684\u76EE\u6807\u6570\u636E\u6587\u4EF6\u8DEF\u5F84\u3002" },
        referencePath: { type: "string", description: "\u540C\u533A\u57DF\u53C2\u8003\u6587\u4EF6\u8DEF\u5F84\uFF08CSV/XLSX/GeoJSON/KML/GPX\uFF09\uFF0C\u7528\u4E8E\u96F6\u624B\u6572\u6570\u5B66\u5BF9\u62CD\u3002" },
        referenceCrs: { type: "string", description: "\u53C2\u8003\u6587\u4EF6\u7684\u5750\u6807\u7CFB\uFF0C\u9ED8\u8BA4 wgs84\u3002" },
        anchors: {
          type: "array",
          description: "\u5DF2\u77E5\u63A7\u5236\u951A\u70B9\u5217\u8868\uFF0C\u6BCF\u9879\u542B refLon\u3001refLat\uFF0C\u53EF\u9009 row\u3001label\u3001refCrs\u3002",
          items: { type: "object", additionalProperties: true }
        },
        candidates: {
          type: "array",
          description: '\u53EF\u9009\uFF1A\u81EA\u5B9A\u4E49\u5019\u9009\u5750\u6807\u7CFB\u5217\u8868\uFF08\u5982 ["wgs84","gcj02","bd09"] \u6216 ["epsg:4528"]\uFF09\u3002',
          items: { type: "string" }
        },
        maxMatchDistanceMeters: { type: "number", description: "\u65E0 row/label \u540C\u540D\u547D\u4E2D\u65F6\u7684\u6700\u8FD1\u70B9\u914D\u5BF9\u9608\u503C\uFF08\u7C73\uFF09\uFF0C\u9ED8\u8BA4 2500\u3002" },
        lonColumn: { type: "string", description: "\u7ECF\u5EA6\u5217\uFF08\u53EF\u9009\u8986\u76D6\uFF09\u3002" },
        latColumn: { type: "string", description: "\u7EAC\u5EA6\u5217\uFF08\u53EF\u9009\u8986\u76D6\uFF09\u3002" },
        sheet: { type: "string", description: "Excel \u5DE5\u4F5C\u8868\uFF08\u53EF\u9009\u8986\u76D6\uFF09\u3002" },
        headerRow: { type: "integer", description: "\u8868\u5934\u884C\u53F7\uFF08\u4ECE 1 \u5F00\u59CB\uFF0C\u53EF\u9009\uFF09\u3002" }
      },
      output: {
        schema: DIAGNOSE_OUTPUT_SCHEMA,
        render: (_args, value) => [{ type: "text", text: renderDiagnoseText(value) }]
      },
      isConcurrencySafe: () => true,
      async execute(args, exec) {
        throwIfAborted(exec);
        const cwd = resolveCwd(exec);
        const inputPath = resolveFromCwd(args.path, cwd);
        const refPath = typeof args.referencePath === "string" && args.referencePath.trim() !== "" ? resolveFromCwd(args.referencePath, cwd) : void 0;
        const result = await diagnoseCrsAsync(inputPath, {
          referencePath: refPath,
          referenceCrs: args.referenceCrs,
          anchors: args.anchors,
          candidates: args.candidates,
          maxMatchDistanceMeters: args.maxMatchDistanceMeters,
          lonColumn: args.lonColumn,
          latColumn: args.latColumn,
          sheet: args.sheet,
          headerRow: args.headerRow
        });
        throwIfAborted(exec);
        return result;
      },
      presentCall(args) {
        return { card: "generic", title: `GeoDoctor \u5750\u6807\u53CD\u63A8 \xB7 ${basename6(cleanInputPath(args.path))}`, rawInput: cleanInputPath(args.path) };
      }
    })
  );
  ctx.tools.register(
    defineTool({
      name: "geodoctor_convert",
      description: "\u5728 geodoctor_inspect \u4F53\u68C0\uFF08\u6216 geodoctor_diagnose_crs \u53CD\u63A8\u786E\u8BA4\uFF09\u540E\u6267\u884C\u7EA0\u504F\u843D\u76D8\uFF1A\u628A\u6709\u6548\u6837\u70B9\u8F6C\u6362\u5230\u76EE\u6807\u5750\u6807\u7CFB\uFF08\u9ED8\u8BA4 WGS84\uFF0C\u652F\u6301\u5730\u7406\u4E0E\u9AD8\u65AF-\u514B\u5415\u683C/UTM \u6295\u5F71\uFF09\uFF0C\u5199\u51FA\u6E05\u6D17 CSV/GeoJSON\u3001reproduce.py\u3001manifest.json\uFF08\u4FBF\u643A relativePath \u4E0E SHA-256\uFF09\u3001\u96F6\u811A\u672C\u4EA4\u4E92\u5F0F HTML/Markdown \u62A5\u544A\u4E0E\u4F4D\u79FB\u5411\u91CF SVG\uFF0C\u5E76\u8FD4\u56DE\u8BBA\u6587\u65B9\u6CD5\u6BB5\u843D methodText\u3002\u82E5\u7528\u6237\u6CA1\u6709\u4EFB\u4F55\u951A\u70B9\u4E14\u60F3\u7528 GIS \u8089\u773C\u786E\u8BA4\u6765\u6E90\uFF0C\u53EF\u4F20 hypothesisPreview=true \u5BFC\u51FA\u4E09\u5047\u8BBE\u5BF9\u7167\u56FE\u5C42 hypotheses_compare.geojson\uFF1BdryRun=true \u53EA\u9884\u89C8\u4E0D\u843D\u76D8\u3002",
      parameters: {
        path: { type: "string", required: true, description: "\u6570\u636E\u6587\u4EF6\u8DEF\u5F84\uFF08CSV/TSV/TXT/XLSX/GeoJSON/KML/GPX/Shapefile .zip\uFF09\u3002" },
        from: { type: "string", description: "\u6765\u6E90\u5750\u6807\u7CFB\uFF1Awgs84 | cgcs2000 | gcj02 | bd09 | epsg3857\uFF0C\u6216\u53D7\u652F\u6301\u7684\u6295\u5F71 EPSG\uFF08\u5982 epsg:4528 / epsg:32650\uFF09\u3002" },
        to: { type: "string", description: "\u76EE\u6807\u5750\u6807\u7CFB\uFF0C\u9ED8\u8BA4 wgs84\uFF08\u652F\u6301 wgs84/cgcs2000/gcj02/bd09/epsg3857 \u53CA\u9AD8\u65AF-\u514B\u5415\u683C/UTM EPSG\uFF09\u3002" },
        lonColumn: { type: "string", description: "\u7ECF\u5EA6\u5217\uFF1A\u5217\u540D\u6216 0 \u8D77\u59CB\u7684\u5217\u5E8F\u53F7\u3002" },
        latColumn: { type: "string", description: "\u7EAC\u5EA6\u5217\uFF1A\u5217\u540D\u6216 0 \u8D77\u59CB\u7684\u5217\u5E8F\u53F7\u3002" },
        sheet: { type: "string", description: "Excel \u5DE5\u4F5C\u8868\u540D\u79F0\u6216 0 \u8D77\u59CB\u7684\u5E8F\u53F7\u3002" },
        header: { type: "boolean", description: "\u9996\u884C\u662F\u5426\u4E3A\u8868\u5934\uFF1B\u7F3A\u7701\u81EA\u52A8\u5224\u65AD\u3002" },
        headerRow: { type: "integer", description: "\u8868\u5934\u6240\u5728\u884C\uFF08\u4ECE 1 \u5F00\u59CB\uFF09\u3002" },
        delimiter: { type: "string", description: "CSV \u5206\u9694\u7B26\uFF1B\u7F3A\u7701\u81EA\u52A8\u55C5\u63A2\u3002" },
        region: { type: "string", enum: ["auto", "china", "global"], description: "\u4E2D\u56FD\u8303\u56F4\u5408\u7406\u6027\u63D0\u9192\u7684\u6A21\u5F0F\uFF0C\u9ED8\u8BA4 auto\u3002" },
        outDir: { type: "string", description: "\u8F93\u51FA\u76EE\u5F55\uFF1B\u7F3A\u7701\u4E3A <cwd>/<outputDirName>/<\u6587\u4EF6\u540D>/\u3002" },
        dryRun: { type: "boolean", description: "\u4E3A true \u65F6\u53EA\u9884\u89C8\u4F4D\u79FB\u4E0E\u8F93\u51FA\u8BA1\u5212\uFF0C\u4E0D\u5199\u4EFB\u4F55\u6587\u4EF6\u3002" },
        hypothesisPreview: { type: "boolean", description: "\u4E3A true \u65F6\u5BFC\u51FA\u4E09\u5047\u8BBE\u5BF9\u7167\u56FE\u5C42 hypotheses_compare.geojson\uFF08WGS84/GCJ-02/BD-09\uFF09\uFF0C\u4F9B\u62D6\u8FDB QGIS \u53E0\u5E95\u56FE\u8089\u773C\u786E\u8BA4\u3002" },
        writeReport: { type: "boolean", description: "\u662F\u5426\u751F\u6210 HTML/Markdown \u62A5\u544A\u4E0E map.svg\uFF0C\u9ED8\u8BA4 true\u3002" },
        title: { type: "string", description: "\u62A5\u544A\u6807\u9898\uFF1B\u7F3A\u7701\u4E3A\u300C<\u6587\u4EF6\u540D> \xB7 \u6837\u70B9\u793A\u610F\u300D\u3002" }
      },
      output: {
        schema: CONVERT_OUTPUT_SCHEMA,
        render: (_args, value) => [{ type: "text", text: renderConvertText(value) }]
      },
      async execute(args, exec) {
        throwIfAborted(exec);
        const cwd = resolveCwd(exec);
        const inputPath = resolveFromCwd(args.path, cwd);
        const trimmedOutDir = typeof args.outDir === "string" ? args.outDir.trim() : "";
        const result = await convertDatasetAsync(inputPath, {
          from: args.from,
          to: args.to ?? settings.defaultOutputCrs,
          lonColumn: args.lonColumn,
          latColumn: args.latColumn,
          sheet: args.sheet,
          header: args.header,
          headerRow: args.headerRow,
          delimiter: args.delimiter,
          region: args.region,
          outDir: trimmedOutDir !== "" ? resolveFromCwd(trimmedOutDir, cwd) : void 0,
          cwd,
          outputDirName: settings.outputDirName,
          dryRun: args.dryRun === true,
          hypothesisPreview: args.hypothesisPreview === true,
          writeReport: args.writeReport !== false,
          title: args.title
        });
        throwIfAborted(exec);
        const { manifest: _manifest, ...rest } = result;
        return rest;
      },
      presentCall(args) {
        return { card: "generic", title: `GeoDoctor \u7EA0\u504F\u4EA4\u4ED8 \xB7 ${basename6(cleanInputPath(args.path))}`, rawInput: cleanInputPath(args.path) };
      }
    })
  );
  ctx.tools.register(
    defineTool({
      name: "geodoctor_verify",
      description: "\u5BC6\u7801\u5B66\u5B8C\u6574\u6027\u6838\u9A8C\uFF08\u53EA\u8BFB\uFF09\u3002\u6821\u9A8C GeoDoctor \u8F93\u51FA\u76EE\u5F55\u6216 manifest.json \u4E2D\u6240\u6709\u8F93\u51FA\u6587\u4EF6\u4E0E\u539F\u59CB\u8F93\u5165\u6587\u4EF6\u7684 SHA-256 \u54C8\u5E0C\u548C\u5B57\u8282\u6570\uFF0C\u8FD4\u56DE verified / tampered / incomplete\u3002\u9002\u7528\u4E8E\u4EA4\u4ED8\u590D\u6838\u4E0E\u5BA1\u7A3F\u4EBA/\u534F\u4F5C\u8005\u8DE8\u673A\u5668\u590D\u9A8C\u3002",
      parameters: {
        path: { type: "string", required: true, description: "GeoDoctor \u8F93\u51FA\u76EE\u5F55\u8DEF\u5F84\u6216 manifest.json \u6587\u4EF6\u8DEF\u5F84\u3002" }
      },
      output: {
        schema: VERIFY_OUTPUT_SCHEMA,
        render: (_args, value) => [{ type: "text", text: renderVerifyText(value) }]
      },
      isConcurrencySafe: () => true,
      async execute(args, exec) {
        throwIfAborted(exec);
        const cwd = resolveCwd(exec);
        const targetPath = resolveFromCwd(args.path, cwd);
        return verifyAuditBundle(targetPath);
      },
      presentCall(args) {
        return { card: "generic", title: `GeoDoctor \u5B8C\u6574\u6027\u6838\u9A8C \xB7 ${basename6(cleanInputPath(args.path))}`, rawInput: cleanInputPath(args.path) };
      }
    })
  );
  if (ctx.skills && typeof ctx.skills.registerProvider === "function") {
    ctx.skills.registerProvider(() => new GeodoctorSkillProvider());
  }
  if (ctx.logger && typeof ctx.logger.info === "function") {
    ctx.logger.info(`geodoctor v${TOOL_VERSION} ready: tools=geodoctor_inspect,geodoctor_diagnose_crs,geodoctor_convert,geodoctor_verify; skill=${GEODOCTOR_SKILL_NAME}`);
  }
  if (process.env.GEODOCTOR_TRACE === "1") {
    process.stderr.write(`[geodoctor] v${TOOL_VERSION} loaded: tools registered = geodoctor_inspect, geodoctor_diagnose_crs, geodoctor_convert, geodoctor_verify; skill provider = ${PROVIDER_NAME}/${GEODOCTOR_SKILL_NAME}
`);
  }
}
var metadata = Object.freeze({
  version: TOOL_VERSION,
  skill: GEODOCTOR_SKILL_NAME,
  provider: PROVIDER_NAME
});
export {
  Config,
  apply,
  inject,
  metadata,
  name
};
