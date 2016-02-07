'use strict';

const gulp = require('gulp');
const p = require('gulp-load-plugins')({
	pattern: ['*'],
	rename: {
		'gulp-css-url-adjuster': 'urlFix',
		'gulp-if': 'ifelse',
		'imagemin-pngquant': 'pngquant'
	}
});

const path = {
	inputHTML: ['dev/*blocks/**/*.html', '!dev/common.blocks/**/*.html', 'dev/html/**/*'],
	excludeHTML: ['**', '!*blocks/**', '!inc/**'],
	inputStyles: ['dev/*blocks/**/*.scss', '!dev/common.blocks/**/*.scss'],
	inputJS: ['dev/*blocks/**/*.js', '!dev/common.blocks/**/*.js'],
	inputImages: ['dev/*blocks/**/*.{jpg,png,gif,svg}', '!dev/common.blocks/**/*'],
	inputFiles: 'dev/files/**/*',
	output: 'public',
	outputStyles: 'public/css',
	outputJS: 'public/js',
	outputImages: 'public/images',
	outputFiles: 'public/files'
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
		.pipe(p.urlFix({
			prependRelative: '../images/'
		}))
		.pipe(p.concat('main.css'))
		.pipe(p.ifelse(isProduction, production))
		.pipe(gulp.dest(path.outputStyles))
});	


gulp.task('js', function() {
	return gulp.src(path.inputJS)
		.pipe(p.concat('main.js'))
		.pipe(p.ifelse(isProduction, p.uglify()))
		.pipe(gulp.dest(path.outputJS));
});

gulp.task('images', function() {
	const production = p.imagemin({
		progressive: true,
		use: [ p.pngquant() ],
		interlaced: true
	});

	return gulp.src(path.inputImages, { since: gulp.lastRun('images') })
		.pipe(p.rename({ dirname: '' }))
		.pipe(p.ifelse(isProduction, production))
		.pipe(gulp.dest(path.outputImages));
});

gulp.task('files', function() {
	return gulp.src(path.inputFiles)
		.pipe(gulp.dest(path.outputFiles));
})

gulp.task('watch', function() {
	gulp.watch(path.inputHTML, gulp.series('html'));
	gulp.watch(path.inputStyles, gulp.series('styles'));
	gulp.watch(path.inputJS, gulp.series('js'));
	gulp.watch(path.inputImages, gulp.series('images'));
	gulp.watch(path.inputFiles, gulp.series('files'));
});

gulp.task('build', gulp.parallel('html', 'styles', 'js', 'images', 'files'));

gulp.task('default', gulp.series('build', 'watch'));

gulp.task('clean', function() {
	return p.del(path.output);
});
