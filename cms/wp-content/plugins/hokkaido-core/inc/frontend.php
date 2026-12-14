<?php
defined( 'ABSPATH' ) || exit;

// Plain quotes everywhere: the front-end controls typography.
add_filter( 'run_wptexturize', '__return_false' );

/** "Ver página" links in wp-admin open the Next.js site. */
function hokkaido_frontend_link( string $url ): string {
	if ( ! is_admin() || wp_doing_ajax() ) {
		return $url;
	}
	$path = hokkaido_path( $url );
	return str_starts_with( $path, '/' ) ? untrailingslashit( HOKKAIDO_FRONTEND_URL ) . $path : $url;
}
add_filter( 'page_link', 'hokkaido_frontend_link' );
add_filter( 'post_type_link', 'hokkaido_frontend_link' );

/** Signed preview link, valid for one hour. */
add_filter(
	'preview_post_link',
	function ( $link, WP_Post $post ) {
		$expires = time() + HOUR_IN_SECONDS;
		return add_query_arg(
			array(
				'id'  => $post->ID,
				'exp' => $expires,
				'sig' => hash_hmac( 'sha256', $post->ID . '|' . $expires, HOKKAIDO_SECRET ),
			),
			untrailingslashit( HOKKAIDO_FRONTEND_URL ) . '/api/preview'
		);
	},
	10,
	2
);
add_filter(
	'allowed_redirect_hosts',
	fn( $hosts ) => array_merge( $hosts, array( (string) wp_parse_url( HOKKAIDO_FRONTEND_URL, PHP_URL_HOST ) ) )
);

/** Ask Next.js to refresh its cache, once per request, after the save is complete. */
function hokkaido_queue_refresh(): void {
	static $queued = false;
	if ( $queued || '' === HOKKAIDO_SECRET ) {
		return;
	}
	$queued = true;
	add_action(
		'shutdown',
		function () {
			wp_remote_post(
				untrailingslashit( HOKKAIDO_FRONTEND_URL ) . '/api/revalidate',
				array(
					'timeout' => 3,
					'headers' => array( 'x-hokkaido-secret' => HOKKAIDO_SECRET ),
				)
			);
		}
	);
}
add_action(
	'transition_post_status',
	function ( $new, $old, $post ) {
		$types = array_merge( array( 'page', 'attachment', 'nav_menu_item' ), array_keys( hokkaido_content_types() ) );
		if ( in_array( $post->post_type, $types, true ) && ( 'publish' === $new || 'publish' === $old ) ) {
			hokkaido_queue_refresh();
		}
	},
	10,
	3
);
add_action( 'acf/options_page/save', 'hokkaido_queue_refresh' );
add_action( 'wp_update_nav_menu', 'hokkaido_queue_refresh' );
add_action( 'attachment_updated', 'hokkaido_queue_refresh' );
add_action( 'deleted_post', 'hokkaido_queue_refresh' );
add_action( 'update_option_page_on_front', 'hokkaido_queue_refresh' );
add_action( 'update_option_nav_menu_locations', 'hokkaido_queue_refresh' );
