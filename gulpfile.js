'use strict';

const gulp = require('gulp');
const p = require('gulp-load-plugins')({
	pattern: ['*'],
	rename: {
		'gulp-if': 'ifelse'
	}
});

const path = {
	inputHTML: ['dev/*blocks/**/*.html', 'dev/html/**/*.*'],
	excludeHTML: ['**', '!*blocks/**', '!inc/**'],
	inputStyles: ['dev/*blocks/**/*.scss', '!dev/common.blocks/**/*.scss'],
	output: 'public',
	outputStyles: 'public/css'
};

const isProduction = process.env.NODE_ENV == 'production';

gulp.task('html', function() {
	return gulp.src(path.inputHTML)
		.pipe(p.fileInclude())
		.pipe(p.filter(path.excludeHTML))
		.pipe(gulp.dest(path.output));
});

gulp.task('styles', function() {
	const production = p.combineMq({
			beautify: false
		})
		.pipe(p.cssnano());
		
	return gulp.src(path.inputStyles, { since: gulp.lastRun('styles') })
		.pipe(p.sass())
		.pipe(p.postcss([p.autoprefixer({ browsers: '> 0.3%, not ie < 10' })]))
		.pipe(p.cssUrlAdjuster({
			prependRelative: '../images/'
		}))
		.pipe(p.ifelse(isProduction, production))
		.pipe(gulp.dest(path.outputStyles))
});	

gulp.task('watch', function() {
	gulp.watch(path.inputHTML, gulp.series('html'));
	gulp.watch(path.inputStyles, gulp.series('styles'));
});

gulp.task('build', gulp.parallel('html', 'styles'));

gulp.task('default', gulp.series('build', 'watch'));

gulp.task('clean', function() {
	return p.del(path.output);
});
