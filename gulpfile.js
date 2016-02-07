'use strict';

const gulp = require('gulp');
const p = require('gulp-load-plugins')({
	pattern: ['*']
});

const path = {
	inputHTML: ['dev/*blocks/**/*.html', 'dev/html/**/*.*'],
	excludeHTML: ['**', '!*blocks/**', '!inc/**'],
	output: 'public'
};

gulp.task('html', function() {
	return gulp.src(path.inputHTML)
		.pipe(p.fileInclude())
		.pipe(p.filter(path.excludeHTML))
		.pipe(gulp.dest(path.output));
});

gulp.task('watch', function() {
	gulp.watch(path.inputHTML, gulp.series('html'));
});

gulp.task('build', gulp.series('html'));

gulp.task('default', gulp.series('build', 'watch'));

gulp.task('clean', function() {
	return p.del(path.output);
});
