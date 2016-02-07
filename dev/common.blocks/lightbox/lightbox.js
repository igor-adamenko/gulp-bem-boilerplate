/*
	для работы нужен блок modal 
*/

$.fn.preload = function() {
    this.each(function(){
        $('<img/>')[0].src = this;
    });
}

var lightbox = {
	els: []
}

function showLightbox(link, index) {
	var $image = $('#lightbox__image');

	$image.load(function() {
		showModal('lightbox');

		$('#lightbox .lightbox__nav').height($image.height());

		$(lightbox.els).preload();
	}).attr('src', link).data('index', index);
}

function changeImage(direction) {
	var $image = $('#lightbox__image'),
		length = lightbox.els.length,
		index = 0;

	if (direction == 'prev') {
		if ($image.data('index') != 0) {
			index = $image.data('index') - 1;
		} else {
			index = length - 1;
		}
	} else {
		if (lightbox.els.length - 1 != $image.data('index')) {
			index = $image.data('index') + 1;
		} else {
			// dummy but safe
			index = 0;
		}
	}

	$image.fadeOut('fast', function () {
        $image.attr('src', lightbox.els[index]);
        $image.fadeIn('fast');
    });
	
	$image.data('index', index);
}

$(function() {
	$('<div/>', {
		'class': 'modal lightbox',
		'id': 'lightbox',
		'html': '<div class="modal__overlay"></div>\
				<div class="modal__body row"> \
				<a href="#" class="lightbox__nav lightbox__nav_left row__col" id="lightbox__nav_left"><span></span></a> \
					<img class="lightbox__image row__col" id="lightbox__image"> \
					<a href="#" class="modal__close lightbox__close">×</a> \
					<a href="#" class="lightbox__nav lightbox__nav_right row__col" id="lightbox__nav_right"><span></span></a> \
				</div>'
	}).appendTo('body');

	var $links = $('.lightbox-link');

	$links.each(function() {
		lightbox.els.push($(this).attr('href'));
	});

	$links.click(function(e) {
		e.preventDefault();

		showLightbox($(this).attr('href'), $(this).index());
	});

	$('#lightbox__nav_left').click(function(e) {
		e.preventDefault();

		changeImage('prev');
	});

	$('#lightbox__nav_right').click(function(e) {
		e.preventDefault();

		changeImage('next');
	});

	$(document).keydown(function(e) {
		if ($('#lightbox').is(':visible')) {
			e.preventDefault(); // prevent the default action (scroll / move caret)
			
			switch (e.which) {
			    case 37: // left
			    	changeImage('prev');
			    	break;

			    case 39: // right
			    	changeImage('prev');
			    	break;

			    default: return; // exit this handler for other keys
			}
		}
	});
});