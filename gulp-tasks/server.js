module.exports = function(gulp, $, path, options) {
	'use strict';

	options = options || {
		isOnline: false,
		bs: require('browser-sync').create()
	};

	const bs = options.bs;

	gulp.task('server', function() {
		bs.init({
			server: path.output,
			open: false,
			browser: 'browser',
			reloadOnRestart: true,
			online: options.isOnline
		});

		bs.watch(path.output + '/**/*.*').on('change', bs.reload);
	});
};