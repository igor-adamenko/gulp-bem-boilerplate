$(document).ready(function() {
	var $carousels = $('.carousel__wrapper');

	if ($carousels.length) {
/*
		$carousels.owlCarousel({
			items: 4,
			loop: true,
			responsive: {
				0: {
					items: 1
				}
			} (for autoresize 1-image-slider; or false)
		});
*/
		$(".carousel__nav_left").click(function() {
			$(this).siblings('.carousel__wrapper').trigger('prev.owl.carousel');
		});

		$(".carousel__nav_right").click(function() {
			$(this).siblings('.carousel__wrapper').trigger('next.owl.carousel');
		});
	}
});