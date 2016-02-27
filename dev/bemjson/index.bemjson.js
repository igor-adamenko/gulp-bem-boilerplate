({
	tag: 'html',
	attrs: {
		lang: 'ru'
	},
	content: [
		{
			tag: 'head',
			content: [
				{
					tag: 'title',
					content: 'Навигация по вёрстке'
				},
				{
					tag: 'meta',
					attrs: {
						name: 'viewport',
						content: 'width=device-width, initial-scale=1.0'
					}
				},
				{
					tag: 'link',
					attrs: {
						href: 'http://fonts.googleapis.com/css?family=PT+Serif&subset=latin,cyrillic',
						rel: 'stylesheet',
						type: 'text/css'
					}
				},
				{
					tag: 'style',
					content: 'body { \
						font-family: "PT Serif", Georgia, serif; \
						font-size: 18px; \
					}'
				}
			]
		},
		{
			tag: 'body',
			content: {
				tag: 'ul',
				content: [
					{
						text: 'Главная',
						url: 'main.html'
					}
				].map(function(item) {
					return {
						tag: 'li',
						content: {
							tag: 'a',
							content: item.text,
							attrs: {
								href: item.url
							}
						}
					}
				})
			}
		}
	]
});