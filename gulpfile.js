'use strict';

const gulp 			= require('gulp');
const bs 			= require('browser-sync').create();
const pathResolver 	= require('path');

const p = require('gulp-load-plugins')({
	replaceString: /^gulp(-|\.)|postcss-/,
	pattern: ['*'],
	rename: {
		'gulp-if': 'ifelse',
		'imagemin-pngquant': 'pngquant'
	}
});

const path = {
	inputHTML: ['dev/blocks/**/*.html', 'dev/html/**/*'],
	output: 'public',

	inputStyles: ['dev/blocks/**/*.{scss,css}'],
	outputStyles: 'public/css',
	
	inputJS: ['dev/blocks/**/*.js'],
	outputJS: 'public/js',
	
	inputImages: ['dev/blocks/**/*.{jpg,png,gif,svg}'],
	outputImages: 'public/images',
	
	inputFiles: 'dev/files/**/*',
	outputFiles: 'public/files',
	
	inputFonts: 'dev/blocks/font/**/*.{eot,svg,ttf,woff,woff2}',
	outputFonts: 'public/fonts'
};

const isProduction 	= process.env.NODE_ENV == 'production';
const isOffline 	= process.env.SERVER_MODE == 'offline';

gulp.task('html', function() {
	const production = p.prettify({
		indent_with_tabs: true,
		indent_inner_html: false,  
		preserve_newlines: true,
		max_preserve_newlines: 2,
		wrap_line_length: 0,
		brace_style: 'collapse',
		extra_liners: []
	});

	return gulp.src(path.inputHTML)
		.pipe(errorHandler('HTML'))

		.pipe(p.fileInclude())
		
		.pipe(p.cached('html'))
		
		.pipe(p.filter(['*.*']))
		.pipe(p.ifelse(isProduction, production))
		.pipe(gulp.dest(path.output))
});

gulp.task('styles', function() {
	const production = p.combineMq({
			beautify: false
		})
		.pipe(p.cssnano());

	function urlMapper(url, type) {
		if (url[0] == '.'
			|| url[0] == '/'
			|| url.indexOf('http') == 0) {
			return url;
		}

		if (type == 'src') {
			return '../fonts/' + url;
		} else {
			return '../images/' + url;
		}
	}

	return gulp.src(path.inputStyles)
		.pipe(errorHandler('Styles'))

		.pipe(p.order())
		.pipe(p.concat('main.scss'))
		.pipe(p.sass())
		
		.pipe(p.postcss([
			p.autoprefixer({ browsers: '> 0.3%, not ie < 10' }),
			p.urlMapper(urlMapper)
		]))
		
		.pipe(p.ifelse(isProduction, production))
		.pipe(gulp.dest(path.outputStyles))
});	

gulp.task('js', function() {
	return gulp.src(path.inputJS)
		.pipe(errorHandler('JS'))
		
		.pipe(p.concat('main.js'))
		.pipe(p.ifelse(isProduction, p.uglify()))
		.pipe(gulp.dest(path.outputJS))
});

gulp.task('images', function() {
	const production = p.imagemin({
		progressive: true,
		use: [p.pngquant()],
		interlaced: true
	});

	return gulp.src(path.inputImages, { since: gulp.lastRun('images') })
		.pipe(errorHandler('Images'))

		.pipe(p.rename({ dirname: '' }))
		.pipe(p.ifelse(isProduction, production))
		.pipe(gulp.dest(path.outputImages))
});

gulp.task('files', function() {
	const production = p.imagemin({
		progressive: true,
		use: [p.pngquant()],
		interlaced: true
	});

	return gulp.src(path.inputFiles, { since: gulp.lastRun('files') })
		.pipe(errorHandler('Files'))
		
		.pipe(p.ifelse(isProduction, production))
		.pipe(gulp.dest(path.outputFiles))
})

gulp.task('fonts', function() {
	return gulp.src(path.inputFonts, { since: gulp.lastRun('fonts') })
		.pipe(errorHandler('Fonts'))

		.pipe(p.rename({ dirname: '' }))
		.pipe(gulp.dest(path.outputFonts))
});

gulp.task('watch', function() {
	gulp.watch(path.inputHTML, gulp.series('html'))
		.on('unlink', function(filepath) {
			const file = pathResolver.resolve(filepath);

			delete p.cached.caches.html[file];
		});
	gulp.watch(path.inputStyles, gulp.series('styles'));
	gulp.watch(path.inputJS, gulp.series('js'));
	gulp.watch(path.inputImages, gulp.series('images'));
	gulp.watch(path.inputFiles, gulp.series('files'));
	gulp.watch(path.inputFonts, gulp.series('fonts'));
});

gulp.task('server', function() {
	bs.init({
		server: path.output,
		open: false,
		browser: 'browser',
		reloadOnRestart: true,
		online: !isOffline
	});

	bs.watch(path.output + '/**/*.*').on('change', bs.reload);
})

gulp.task('build', gulp.parallel('html', 'styles', 'js', 'images', 'files', 'fonts'));

gulp.task('default', gulp.series('build', gulp.parallel('watch', 'server')));

gulp.task('clean', function() {
	return p.del(path.output)
});

function errorHandler(title) {
	return p.plumber({
		errorHandler: p.notify.onError(function(err) {
			return {
				title: title,
				message: err.message
			};
		})
	});
}
