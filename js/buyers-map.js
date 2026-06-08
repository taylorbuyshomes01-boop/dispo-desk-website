/* Dispo Desk — buyers-map.js */
(function () {
  'use strict';

  var GOLD = '#F2C94C';

  /* Color stops for home value scale */
  var HV_STOPS = [
    { val: 100000,  hex: '#4DB6FF' },
    { val: 250000,  hex: '#28D6A3' },
    { val: 350000,  hex: '#F2C94C' },
    { val: 500000,  hex: '#FF8A3D' },
    { val: 700000,  hex: '#FF4F6D' }
  ];

  /* Color stops for YoY growth scale */
  var HVG_STOPS = [
    { val: -3,  hex: '#4DB6FF' },
    { val: 0,   hex: '#9AA3AF' },
    { val: 2,   hex: '#28D6A3' },
    { val: 4,   hex: '#F2C94C' },
    { val: 7,   hex: '#FF4F6D' }
  ];

  function hexToRgb(hex) {
    var r = parseInt(hex.slice(1,3),16);
    var g = parseInt(hex.slice(3,5),16);
    var b = parseInt(hex.slice(5,7),16);
    return [r,g,b];
  }

  function rgbToHex(r,g,b) {
    return '#' + [r,g,b].map(function(v){
      return Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0');
    }).join('');
  }

  function interpolateColor(stops, value) {
    if (value <= stops[0].val) return stops[0].hex;
    if (value >= stops[stops.length-1].val) return stops[stops.length-1].hex;
    for (var i = 0; i < stops.length - 1; i++) {
      var lo = stops[i], hi = stops[i+1];
      if (value >= lo.val && value <= hi.val) {
        var t = (value - lo.val) / (hi.val - lo.val);
        var c0 = hexToRgb(lo.hex), c1 = hexToRgb(hi.hex);
        return rgbToHex(
          c0[0] + t*(c1[0]-c0[0]),
          c0[1] + t*(c1[1]-c0[1]),
          c0[2] + t*(c1[2]-c0[2])
        );
      }
    }
    return stops[stops.length-1].hex;
  }

  function getRadius(pop) {
    if (pop >= 5000000)  return 24;
    if (pop >= 2000000)  return 20;
    if (pop >= 1000000)  return 16;
    if (pop >= 500000)   return 13;
    if (pop >= 200000)   return 10;
    if (pop >= 100000)   return 8;
    return 7;
  }

  function fmtCurrency(v) {
    if (!v) return 'N/A';
    return '$' + Math.round(v).toLocaleString();
  }

  function fmtPop(p) {
    if (!p) return 'N/A';
    if (p >= 1000000) return (p/1000000).toFixed(1) + 'M';
    if (p >= 1000)    return Math.round(p/1000) + 'K';
    return p;
  }

  function fmtPct(v) {
    if (v === null || v === undefined) return 'N/A';
    var sign = v >= 0 ? '+' : '';
    return sign + v.toFixed(1) + '%';
  }

  var activeMetric = 'hv';
  var map, markers = [];

  function getColor(metro) {
    if (activeMetric === 'hvg') {
      return interpolateColor(HVG_STOPS, metro.hvg);
    }
    return interpolateColor(HV_STOPS, metro.hv);
  }

  function buildTooltip(metro) {
    return '<div class="map-tip">' +
      '<div class="map-tip-top">' +
        '<div class="map-tip-city">' + metro.name + '</div>' +
        '<div class="map-tip-pill">' + (activeMetric === 'hvg' ? fmtPct(metro.hvg) : fmtCurrency(metro.hv)) + '</div>' +
      '</div>' +
      '<div class="map-tip-row"><span class="map-tip-key">Home Value</span><span class="map-tip-val">' + fmtCurrency(metro.hv) + '</span></div>' +
      '<div class="map-tip-row"><span class="map-tip-key">YoY Growth</span><span class="map-tip-val ' + (metro.hvg >= 3 ? 'map-tip-hot' : metro.hvg < 0 ? 'map-tip-cool' : '') + '">' + fmtPct(metro.hvg) + '</span></div>' +
      '<div class="map-tip-row"><span class="map-tip-key">Overvalued</span><span class="map-tip-val">' + fmtPct(metro.ov) + '</span></div>' +
      '<div class="map-tip-row"><span class="map-tip-key">Price Cuts</span><span class="map-tip-val">' + fmtPct(metro.pc) + '</span></div>' +
      '<div class="map-tip-row"><span class="map-tip-key">Population</span><span class="map-tip-val">' + fmtPop(metro.pop) + '</span></div>' +
    '</div>';
  }

  function updateColors() {
    markers.forEach(function(obj) {
      obj.circle.setStyle({ fillColor: getColor(obj.metro) });
      obj.circle.bindTooltip(buildTooltip(obj.metro), { className: 'map-tip-wrap', sticky: true, direction: 'top', offset: [0, -6] });
    });
  }

  function initMap(data) {
    var container = document.getElementById('buyers-map-el');
    if (!container) return;

    map = L.map('buyers-map-el', {
      center: [38.5, -97],
      zoom: 4,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: false
    });

    /* CartoDB Dark Matter tiles */
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 10,
      minZoom: 3
    }).addTo(map);

    /* State label layer on top (subtle) */
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 10,
      minZoom: 3,
      pane: 'shadowPane'
    }).addTo(map);

    data.forEach(function(metro) {
      if (!metro.lat || !metro.lng) return;

      var color  = getColor(metro);
      var radius = getRadius(metro.pop);

      var circle = L.circleMarker([metro.lat, metro.lng], {
        radius: radius,
        fillColor: color,
        color: '#FFFFFF',
        weight: 2,
        opacity: 0.92,
        fillOpacity: 0.9,
        className: 'market-bubble'
      });

      circle.bindTooltip(buildTooltip(metro), {
        className: 'map-tip-wrap',
        sticky: true,
        direction: 'top',
        offset: [0, -6]
      });

      circle.addTo(map);
      markers.push({ circle: circle, metro: metro });

      circle.on('mouseover', function() {
        circle.setRadius(radius + 4);
        circle.setStyle({
          weight: 3,
          fillOpacity: 1
        });
        circle.bringToFront();
      });

      circle.on('mouseout', function() {
        circle.setRadius(radius);
        circle.setStyle({
          weight: 2,
          fillOpacity: 0.9
        });
      });
    });

    /* Metric toggle */
    var btnHv  = document.getElementById('map-btn-hv');
    var btnHvg = document.getElementById('map-btn-hvg');

    if (btnHv && btnHvg) {
      btnHv.addEventListener('click', function() {
        activeMetric = 'hv';
        btnHv.classList.add('active');
        btnHvg.classList.remove('active');
        updateColors();
        updateLegend();
      });
      btnHvg.addEventListener('click', function() {
        activeMetric = 'hvg';
        btnHvg.classList.add('active');
        btnHv.classList.remove('active');
        updateColors();
        updateLegend();
      });
    }
  }

  function updateLegend() {
    var labels = document.querySelectorAll('.map-legend-label');
    if (!labels.length) return;
    if (activeMetric === 'hv') {
      var hvLabels = ['<$150K','$250K','$350K','$500K','$700K+'];
      labels.forEach(function(el, i) { el.textContent = hvLabels[i] || ''; });
    } else {
      var hvgLabels = ['<-2%','0%','+2%','+5%','+7%+'];
      labels.forEach(function(el, i) { el.textContent = hvgLabels[i] || ''; });
    }
  }

  document.addEventListener('DOMContentLoaded', function() {
    var mapSection = document.getElementById('buyers-map-section');
    if (!mapSection) return;

    fetch('/js/metro-data.json')
      .then(function(r) { return r.json(); })
      .then(function(data) {
        /* Filter to only US-bound metros */
        var filtered = data.filter(function(m) {
          return m.lat && m.lng && m.lat > 18 && m.lat < 72 && m.lng > -170 && m.lng < -60;
        });
        initMap(filtered);
      })
      .catch(function() {
        mapSection.style.display = 'none';
      });
  });

})();
