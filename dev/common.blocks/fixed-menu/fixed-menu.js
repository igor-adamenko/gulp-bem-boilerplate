(function ( $ ) {
	$.fn.fixMenu = function() {
		var offset = this.offset().top,
			$menu = this;

		var $placeholder = $('<div/>').height($menu.height())
									  .hide()
									  .insertAfter($menu);

		$(window).scroll(function() {
			if ($(this).scrollTop() > offset) {
				$menu.addClass('fixed-menu');
				$placeholder.show();
			} else {
				$menu.removeClass('fixed-menu');
				$placeholder.hide();
			}
		});
	};
})(jQuery) 