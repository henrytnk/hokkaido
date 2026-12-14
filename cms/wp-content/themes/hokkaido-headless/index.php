<?php
// Visitors never see WordPress: send them to the same path on the Next.js site.
$target = defined( 'HOKKAIDO_FRONTEND_URL' ) ? untrailingslashit( HOKKAIDO_FRONTEND_URL ) : '';
if ( $target && untrailingslashit( home_url() ) !== $target ) {
	$path = (string) wp_parse_url( add_query_arg( array() ), PHP_URL_PATH );
	wp_redirect( $target . '/' . ltrim( $path, '/' ), 302 );
	exit;
}
status_header( 404 );
