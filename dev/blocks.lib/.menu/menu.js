$(function() {
	var $menu = $('#menu');

	$menu.accordion({
		active: false,
		collapsible: true,
		icons: false,
		heightStyle: "content"
	});

	$('.menu__item', $menu).click(function(e) {
		var href = $(this).find('a.menu__title').attr('href');
		if (href) { 
			e.preventDefault();
			location.href = href;
		}
	});

	var $active = $('.menu__subitem_active', $menu);

	if ($active.length) {
		var index = parseInt($active.closest('.menu__submenu').index() / 2);
		$menu.accordion('option', 'active', index);
	}
});