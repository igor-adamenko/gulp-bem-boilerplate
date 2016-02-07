var GoogleMap = {
	loaded: 'googlemap.loaded',
	fail: 'googlemap.failed',
	wait: function(cb) {
		$(document).one(GoogleMap.loaded, cb);
	}
};

$.getScript('https://maps.googleapis.com/maps/api/js')
	.done(function() {
		$(document).trigger(GoogleMap.loaded);
	})
	.fail(function() {
		$(document).trigger(GoogleMap.fail);
	})
 

// GoogleMap.wait(function() {
// 	var $map = $('#map');

// 	if ($map.length) {
// 		function initialize() {
// 			var mapCanvas = $map[0],
// 				mapPosition = new google.maps.LatLng(41.9018781, -87.9496987),
// 				mapOptions = {
// 					center: mapPosition,
// 					zoom: 17,
// 					mapTypeId: google.maps.MapTypeId.ROADMAP
// 				},
// 				map = new google.maps.Map(mapCanvas, mapOptions),
// 				marker = new google.maps.Marker({
// 					position: mapPosition,
// 					map: map,
// 					animation: google.maps.Animation.DROP,
// 					icon: 'images/map-marker.png'
// 				})
// 				// infowindow = new google.maps.InfoWindow({
// 					// content: 'Мы здесь!'
// 				// });

// 			// google.maps.event.addListener(marker, 'click', function() {
// 				// infowindow.open(map, marker);
// 			// });
// 		}

// 		google.maps.event.addDomListener(window, 'load', initialize);
// 	}
// });
