'use strict';

const gulp 			= require('gulp');
const bs 			= require('browser-sync').create();
const pathResolver 	= require('path');

const p = require('gulp-load-plugins')({
	pattern: ['*'],
	rename: {
		'gulp-css-url-adjuster': 'urlFix',
		'gulp-if': 'ifelse',
		'imagemin-pngquant': 'pngquant'
	}
});

const path = {
	inputHTML: ['dev/blocks/**/*.html', 'dev/html/**/*'],
	excludeHTML: ['**', '!blocks/**', '!_inc/**'],
	output: 'public',

	inputStyles: ['dev/blocks/**/*.scss'],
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
	return gulp.src(path.inputHTML)
		.pipe(errorHandler('HTML'))

		.pipe(p.fileInclude())
		
		.pipe(p.cached('html'))
		
		.pipe(p.filter(path.excludeHTML))
		.pipe(gulp.dest(path.output))
});

gulp.task('styles', function() {
	const production = p.combineMq({
			beautify: false
		})
		.pipe(p.cssnano());

	const fontsPath = 'font/**/*.css';
	const fontsFilter = p.filter([fontsPath], { restore: true });
	const notFontsFilter = p.filter(['**', '!' + fontsPath], { restore: true });

	return gulp.src(path.inputStyles)
		.pipe(errorHandler('Styles'))

		.pipe(p.sass())
		
		.pipe(p.cached('styles'))
		
		.pipe(p.postcss([p.autoprefixer({ browsers: '> 0.3%, not ie < 10' })]))

		.pipe(fontsFilter)
		.pipe(p.urlFix({
			prependRelative: '../fonts/'
		}))
		.pipe(fontsFilter.restore)
		
		.pipe(notFontsFilter)
		.pipe(p.urlFix({
			prependRelative: '../images/'
		}))
		.pipe(notFontsFilter.restore)
		
		.pipe(p.remember('styles'))

		.pipe(p.concat('main.css'))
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
	return gulp.src(path.inputFiles, { since: gulp.lastRun('files') })
		.pipe(errorHandler('Files'))
		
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
	gulp.watch(path.inputStyles, gulp.series('styles'))
		.on('unlink', function(filepath) {
			const file = pathResolver.resolve(filepath).slice(0, -4) + 'css';

			p.remember.forget('styles', file);
			delete p.cached.caches.styles[file];
		});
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
};