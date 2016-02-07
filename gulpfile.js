'use strict';

const gulp = require('gulp');
const p = require('gulp-load-plugins')({
	pattern: ['*']
});

const path = {
	inputHTML: 'dev/html/**/*.*',
	inputHTMLInc: 'dev/html/inc/',
	output: 'public'
};

gulp.task('clean', function() {
	return p.del(path.output);
});

gulp.task('html', function() {
	return gulp.src(path.inputHTML)
		.pipe(p.fileInclude())
		.pipe(p.filter(['*', '!' + path.inputHTMLInc]))
		.pipe(gulp.dest(path.output));
});

gulp.task('watch', function() {
	gulp.watch(path.inputHTML, gulp.series('html'));
});

gulp.task('build', gulp.series('html'));

gulp.task('default', gulp.series('build', 'watch'));
