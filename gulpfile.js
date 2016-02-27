'use strict';

const gulp 			= require('gulp');
const bs 			= require('browser-sync').create();
const pathResolver 	= require('path');

const $ = require('gulp-load-plugins')({
	replaceString: /^gulp(-|\.)|postcss-/,
	pattern: ['*'],
	rename: {
		'gulp-if': 'ifelse',
		'imagemin-pngquant': 'pngquant'
	}
});

const path = {
	releases: 'releases',
	output: 'public',

	inputBEMJSON: ['dev/bemjson/**/*.bemjson.js'],

	inputBEMHTML: ['dev/blocks/**/*.bemhtml.js'],
	outputBEMHTML: 'dev/bemjson',
	BEMHTML: 'template.bemhtml.js',

	inputHTML: ['dev/blocks/**/*.html', 'dev/html/**/*'],

	inputStyles: ['dev/blocks/**/*.{scss,css}'],
	outputStyles: 'public/css',
	
	inputJS: ['dev/blocks/**/*.js', '!dev/blocks/**/*.bemhtml.js'],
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

gulp.task('bemhtml', function() {
	return gulp.src(path.inputBEMHTML)
		.pipe($.concat(path.BEMHTML))
		.pipe(gulp.dest(path.outputBEMHTML));
});

gulp.task('bemjson', function() {
	return gulp.src(path.inputBEMJSON)
		.pipe($.bemjson2html({ template: path.outputBEMHTML + '/' + path.BEMHTML }))
		.pipe($.rename(function(path) {
			path.basename = path.basename.replace(/.bemjson/, '');
			path.extname = '.html';
		}))
		.pipe(gulp.dest(path.output));
});

gulp.task('html', function() {
	const production = $.prettify({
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

		.pipe($.fileInclude())
		
		.pipe($.cached('html'))
		
		.pipe($.filter(['*.*']))
		.pipe($.ifelse(isProduction, production))
		.pipe(gulp.dest(path.output))
});

gulp.task('styles', function() {
	const production = $.combineMq({
			beautify: false
		})
		.pipe($.cssnano());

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

		.pipe($.order())
		.pipe($.concat('main.scss'))
		.pipe($.sass())
		
		.pipe($.postcss([
			$.autoprefixer({ browsers: '> 0.3%, not ie < 10' }),
			$.urlMapper(urlMapper)
		]))
		
		.pipe($.ifelse(isProduction, production))
		.pipe(gulp.dest(path.outputStyles))
});	

gulp.task('js', function() {
	return gulp.src(path.inputJS)
		.pipe(errorHandler('JS'))
		
		.pipe($.concat('main.js'))
		.pipe($.ifelse(isProduction, $.uglify()))
		.pipe(gulp.dest(path.outputJS))
});

gulp.task('images', function() {
	const production = $.imagemin({
		progressive: true,
		use: [$.pngquant()],
		interlaced: true
	});

	return gulp.src(path.inputImages, { since: gulp.lastRun('images') })
		.pipe(errorHandler('Images'))

		.pipe($.rename({ dirname: '' }))
		.pipe($.ifelse(isProduction, production))
		.pipe(gulp.dest(path.outputImages))
});

gulp.task('files', function() {
	const production = $.imagemin({
		progressive: true,
		use: [$.pngquant()],
		interlaced: true
	});

	return gulp.src(path.inputFiles, { since: gulp.lastRun('files') })
		.pipe(errorHandler('Files'))
		
		.pipe($.ifelse(isProduction, production))
		.pipe(gulp.dest(path.outputFiles))
})

gulp.task('fonts', function() {
	return gulp.src(path.inputFonts, { since: gulp.lastRun('fonts') })
		.pipe(errorHandler('Fonts'))

		.pipe($.rename({ dirname: '' }))
		.pipe(gulp.dest(path.outputFonts))
});

gulp.task('watch', function() {
	gulp.watch(path.inputHTML, gulp.series('html'))
		.on('unlink', function(filepath) {
			const file = pathResolver
							.resolve(filepath)
							.replace(/\\/g, '/');

			delete $.cached.caches.html[file];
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

gulp.task('build', gulp.parallel(gulp.series('bemhtml', 'bemjson', 'html'), 'styles', 'js', 'images', 'files', 'fonts'));

gulp.task('default', gulp.series('build', gulp.parallel('watch', 'server')));

gulp.task('clean', function() {
	return $.del(path.output)
});

gulp.task('zip', function() {
	const name = typeof process.env.BUILD_VERSION !== 'undefined' 
					? process.env.BUILD_VERSION
					: require('./package.json').version;

	return gulp.src(path.output + '/**/*.*')
		.pipe($.zip(name + '.zip'))
		.pipe(gulp.dest(path.releases));
});

gulp.task('release', gulp.series('clean', 'build', 'zip'));

function errorHandler(title) {
	return $.plumber({
		errorHandler: $.notify.onError(function(err) {
			return {
				title: title  + ' (' + err.plugin + ')',
				message: err.message
			};
		})
	});
}
