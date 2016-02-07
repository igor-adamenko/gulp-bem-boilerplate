/*!
 * jQuery Countdown plugin v1.0
 * http://www.littlewebthings.com/projects/countdown/
 *
 * Copyright 2010, Vassilis Dourdounis
 * 
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * 
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 * 
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */
(function($){

	$.fn.countDown = function (options) {

		config = {};

		$.extend(config, options);

		diffSecs = this.setCountDown(config);
	
		if (config.onComplete)
		{
			$.data($(this)[0], 'callback', config.onComplete);
		}
		if (! $('.countdown__dash_weeks', $(this)[0]).length)
		{
			$.data($(this)[0], 'omitWeeks', true);
		}

		$('#' + $(this).attr('id') + ' .countdown__digit').html('<div class="countdown__digit_top"></div><div class="countdown__digit_bottom"></div>');
		$(this).doCountDown($(this).attr('id'), diffSecs, config.duration ? config.duration : 500);

		return this;

	};

	$.fn.stopCountDown = function () {
		clearTimeout($.data(this[0], 'timer'));
	};

	$.fn.startCountDown = function () {
		this.doCountDown($(this).attr('id'),$.data(this[0], 'diffSecs'), 500);
	};

	$.fn.setCountDown = function (options) {
		var targetTime = new Date();

		if (options.targetDate)
		{
			targetTime = new Date(options.targetDate.month + '/' + options.targetDate.day + '/' + options.targetDate.year + ' ' + options.targetDate.hour + ':' + options.targetDate.min + ':' + options.targetDate.sec + (options.targetDate.utc ? ' UTC' : ''));
		}
		else if (options.targetOffset)
		{
			targetTime.setFullYear(options.targetOffset.year + targetTime.getFullYear());
			targetTime.setMonth(options.targetOffset.month + targetTime.getMonth());
			targetTime.setDate(options.targetOffset.day + targetTime.getDate());
			targetTime.setHours(options.targetOffset.hour + targetTime.getHours());
			targetTime.setMinutes(options.targetOffset.min + targetTime.getMinutes());
			targetTime.setSeconds(options.targetOffset.sec + targetTime.getSeconds());
		}

		var nowTime = new Date();

		diffSecs = Math.floor((targetTime.valueOf() - nowTime.valueOf()) / 1000);

		$.data(this[0], 'diffSecs', diffSecs);

		return diffSecs;
	};

	$.fn.doCountDown = function (id, diffSecs, duration) {
		$this = $('#' + id);
		if (diffSecs <= 0)
		{
			diffSecs = 0;
			if ($.data($this[0], 'timer'))
			{
				clearTimeout($.data($this[0], 'timer'));
			}
		}

		secs = diffSecs % 60;
		mins = Math.floor(diffSecs / 60) % 60;
		hours = Math.floor(diffSecs / 60 / 60) % 24;
		if ($.data($this[0], 'omitWeeks') == true)
		{
			days = Math.floor(diffSecs / 60 / 60 / 24);
			weeks = Math.floor(diffSecs / 60 / 60 / 24 / 7);
		}
		else 
		{
			days = Math.floor(diffSecs / 60 / 60 / 24) % 7;
			weeks = Math.floor(diffSecs / 60 / 60 / 24 / 7);
		}

		$this.dashChangeTo(id, 'countdown__dash_secs', secs, duration ? duration : 800);
		$this.dashChangeTo(id, 'countdown__dash_mins', mins, duration ? duration : 1200);
		$this.dashChangeTo(id, 'countdown__dash_hours', hours, duration ? duration : 1200);
		$this.dashChangeTo(id, 'countdown__dash_days', days, duration ? duration : 1200);
		$this.dashChangeTo(id, 'countdown__dash_weeks', weeks, duration ? duration : 1200);

		$.data($this[0], 'diffSecs', diffSecs);
		if (diffSecs > 0)
		{
			e = $this;
			t = setTimeout(function() { e.doCountDown(id, diffSecs - 1) } , 1000);
			$.data(e[0], 'timer', t);
		} 
		else if (cb = $.data($this[0], 'callback')) 
		{
			$.data($this[0], 'callback')();
		}

	};

	$.fn.dashChangeTo = function(id, dash, n, duration) {
		  $this = $('#' + id);
		 
		  for (var i = ($this.find('.' + dash + ' .countdown__digit').length - 1); i >= 0; i--)
		  {
				var d = n % 10;
				n = (n - d) / 10;
				$this.digitChangeTo('#' + $this.attr('id') + ' .' + dash + ' .countdown__digit:eq('+i+')', d, duration);
		  }
	};

	$.fn.digitChangeTo = function (digit, n, duration) {
		if (!duration)
		{
			duration = 800;
		}
		if ($(digit + ' .countdown__digit_top').html() != n + '')
		{

			$(digit + ' .countdown__digit_top').css({'display': 'none'});
			$(digit + ' .countdown__digit_top').html((n ? n : '0')).slideDown(duration);

			$(digit + ' .countdown__digit_bottom').animate({'height': ''}, duration, function() {
				$(digit + ' .countdown__digit_bottom').html($(digit + ' .countdown__digit_top').html());
				$(digit + ' .countdown__digit_bottom').css({'display': 'block', 'height': ''});
				$(digit + ' .countdown__digit_top').hide().slideUp(10);
			});
		}
	};

})(jQuery);

$(document).ready(function() {
	function countdownParse($obj) {
		if ($obj.data('type') == 'offset') {
			return {
				day: 	check0($obj.data('day')),	
				month: 	check0($obj.data('month')),	
				year: 	check0($obj.data('year')),	
				hour: 	check0($obj.data('hour')),	
				min: 	check0($obj.data('min')),	
				sec: 	check0($obj.data('sec'))	
			}
		} else if ($obj.data('type') == 'date') {
			if ($obj.data('date')) {
				var date = new Date($obj.data('date'));
			} else if ($obj.data('ms')) {
				var date = new Date($obj.data('ms'));
			}

			return {
				day:	date.getDate(),
				month: 	date.getMonth() + 1,
				year: 	date.getFullYear(),
				hour: 	date.getHours(),
				min: 	date.getMinutes(),
				sec: 	date.getSeconds()
			}
		}
		
	}

	function check0(integer) {
		return integer ? integer : 0;
	}

	var $countdowns = $('.countdown');

	if ($countdowns.length) {
		$countdowns.each(function(index, el) {
			var $el = $(el);
			$el.attr('id', 'countdown-' + index);
			
			if ($el.data('complete')) {
				var complete = eval($el.data('complete'));
			}

			if ($el.data('type') == 'date') {
				$el.countDown({
					targetDate: countdownParse($el),
					onComplete: complete
				});
			} else if ($el.data('type') == 'offset') {
				$el.countDown({
					targetOffset: countdownParse($el),
					onComplete: complete
				});
			}
		});
	}
});