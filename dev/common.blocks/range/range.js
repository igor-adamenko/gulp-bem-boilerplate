$(function() {
	var $ranges = $('.range');

	if ($ranges.length) {
		var $range = $('.range__slider', $ranges);

		$range.each(function() {
			var $min = $(this).siblings('.range__inputs').find('input[rel="min"]'),
				$max = $(this).siblings('.range__inputs').find('input[rel="max"]'),
				$slider = $(this);
			
			$slider.slider({
				range: true,
				slide: function(event, ui) {
					$min.val(ui.values[0]);
					$max.val(ui.values[1]);
				},
				change: function(event, ui) {
					$min.val(ui.values[0]);
					$max.val(ui.values[1]);
				}
			});
			
			$min.val($slider.slider("values", 0));
			$max.val($slider.slider("values", 1));

			$min.change(function() {
				$slider.slider('option', {
					values: [$(this).val(), $slider.slider('values', 1)]
				});
			});

			$max.change(function() {
				$slider.slider('option', {
					values: [$slider.slider('values', 0), $(this).val()]
				});
			});
		});
	}
});