/*
	showModal(id, cbstr) -- показывает окно с id = id ,
							устанавливает ему колбэк атрибутом-строкой со значением cbstr
	closeModal(id) -- закрывает окно с id = id 
	changeModal(id1, id2, cbstr) -- закрывает окно с id1 и открывает с id2 (и cbstr ему)
	closeAllModal()	-- закрывает все окна
*/

function callModalCallback($el) {
	if (!! $el.data('window-cb')) {
		var fn = "return " + $el.data('window-cb');
		var cb = new Function(fn);
		
		cb();
	}
}

function showModal(id, cbstr) {
	closeAllModal();
	var $el = $('#' + id);
	if ($el.length) {
		$('body').css('overflow', 'hidden');
		$el.fadeIn(200);
		$el.data('window-cb', cbstr);
	}
}

function closeModal(id) {
	var $el = $('#' + id);

	if ($el.length) {
		$('body').css('overflow', '');
		$el.fadeOut(200);
		callModalCallback($el);
	}
}

function $closeClosestModal($el) {
	$el.closest('.modal').fadeOut(200);
	$('body').css('overflow', '');
	callModalCallback($el.closest('.modal'));
}

function changeModal(id1, id2, cbstr) {
	var $el1 = $('#' + id1),
		$el2 = $('#' + id2);

	if ($el1.length && $el2.length) {
		$el1.fadeOut(200, function() {
			$el2.fadeIn(200);
			$el2.data('window-cb', cbstr);
		});
	}
}

function closeAllModal() {
	var $els = $('.modal');

	if ($els.length) {
		$els.each(function() {
			closeModal($(this).attr('id'));
		});
	}
}

$(function() {
	var $showModalLinks = $('.modal__show'),
		$closeModalLinks = $('.modal__close'),
		$modalOverlays = $('.modal__overlay');

	if ($showModalLinks.length) {
		$showModalLinks.each(function() {
			if (!$._data(this, 'events') || !$._data(this, 'events').click) {
				$(this).click(function(e) {
					e.preventDefault();
					showModal($(this).data('window'), $(this).data('window-cb'));
				});
			}
		});
	}

	if ($closeModalLinks.length) {
		$closeModalLinks.click(function(e) {
			e.preventDefault();
			$closeClosestModal($(this));
		});
	}

	if ($modalOverlays.length) {
		$modalOverlays.click(function () {
			$closeClosestModal($(this));
		});
	}

	$(document).keyup(function(e){
		if(e.keyCode === 27) closeAllModal();
	});

});