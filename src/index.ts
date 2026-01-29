const API = 'https://api.streamable.com/';

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);
		const id = url.pathname.slice(1);

		if (!id) return new Response('missing id', { status: 400 });

		const cacheKey = new Request(url.toString(), request);
		const cache = caches.default;

		let response = await cache.match(cacheKey);

		if (!response) {
			console.log(`cache miss for ${id}`);
			const videoResponse = await fetch(`${API}/videos/${id}`);
			const data: any = await videoResponse.json();

			const html = `
		    <!DOCTYPE html>
		    <html lang="en">
		    <head>
		        <meta charset="UTF-8">
		        <title>FixStreamable by tezos</title>
				<meta property="theme-color" content="#6363ff"/>
		        <meta property="og:type" content="video.other">
		        <meta property="og:url" content="${data.files.mp4.url}">
		        <meta property="og:video" content="${data.files.mp4.url}">
		        <meta property="og:video:url" content="${data.files.mp4.url}">
		        <meta property="og:video:secure_url" content="${data.files.mp4.url}">
		        <meta property="og:video:type" content="video/mp4">

		        <meta property="og:video:width" content="${data.files.mp4.width}">
		        <meta property="og:video:height" content="${data.files.mp4.height}">

				<!--yes, im so shameless that im gonna mark this.-->
				<meta property="og:site_name" content="FixStreamable - tezos">
		        <meta property="og:title" content="${data.title} - FixStreamable">
		        <meta property="og:description" content="">
		    </head>
		    <body>
		        <p>redirecting...</p>
		        <script>window.location.href = "${data.files.mp4.url}";</script>
		    </body>
		    </html>
		    `;

			response = new Response(html, {
				headers: {
					'Cache-Control': 'public, max-age=60, s-maxage=60',
					'content-type': 'text/html;charset=UTF-8',
				},
			});
			ctx.waitUntil(cache.put(cacheKey, response.clone()));
		} else {
			console.log(`cache hit for ${id}`);
		}

		return response;
	},
} satisfies ExportedHandler<Env>;
