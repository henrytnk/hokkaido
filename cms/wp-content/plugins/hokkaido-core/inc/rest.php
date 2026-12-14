<?php
defined( 'ABSPATH' ) || exit;

function hokkaido_has_secret( WP_REST_Request $request ): bool {
	return '' !== HOKKAIDO_SECRET && hash_equals( HOKKAIDO_SECRET, (string) $request->get_header( 'x-hokkaido-secret' ) );
}

add_action(
	'rest_api_init',
	function () {
		$public = array(
			'methods'             => 'GET',
			'permission_callback' => '__return_true',
		);
		register_rest_route( 'hokkaido/v1', '/site', $public + array( 'callback' => 'hokkaido_rest_site' ) );
		register_rest_route( 'hokkaido/v1', '/paths', $public + array( 'callback' => 'hokkaido_rest_paths' ) );
		register_rest_route( 'hokkaido/v1', '/content', $public + array( 'callback' => 'hokkaido_rest_content' ) );
		register_rest_route(
			'hokkaido/v1',
			'/preview/(?P<id>\d+)',
			array(
				'methods'             => 'GET',
				'permission_callback' => 'hokkaido_has_secret',
				'callback'            => 'hokkaido_rest_preview',
			)
		);
		register_rest_route(
			'hokkaido/v1',
			'/contact',
			array(
				'methods'             => 'POST',
				'permission_callback' => 'hokkaido_has_secret',
				'callback'            => 'hokkaido_rest_contact',
			)
		);
	}
);

function hokkaido_menu( string $location ): array {
	$locations = get_nav_menu_locations();
	$items     = empty( $locations[ $location ] ) ? array() : wp_get_nav_menu_items( $locations[ $location ] );
	$tree      = array();
	foreach ( (array) $items as $item ) {
		if ( ! $item ) {
			continue;
		}
		$node = array(
			'title'    => $item->title,
			'url'      => hokkaido_path( $item->url ),
			'target'   => $item->target,
			'children' => array(),
		);
		$parent = (int) $item->menu_item_parent;
		if ( $parent && isset( $tree[ $parent ] ) ) {
			$tree[ $parent ]['children'][] = $node;
		} else {
			$tree[ $item->ID ] = $node;
		}
	}
	return array_values( $tree );
}

function hokkaido_rest_site(): WP_REST_Response {
	$options = hokkaido_clean( hokkaido_fields( 'option' ) );
	unset( $options['form_destino'] );
	return new WP_REST_Response(
		array(
			'options' => (object) $options,
			'menus'   => array(
				'principal' => hokkaido_menu( 'principal' ),
				'rodape'    => hokkaido_menu( 'rodape' ),
			),
		)
	);
}

function hokkaido_rest_paths(): WP_REST_Response {
	$posts = get_posts(
		array(
			'post_type'   => array_merge( array( 'page' ), array_keys( hokkaido_content_types() ) ),
			'numberposts' => -1,
		)
	);
	return new WP_REST_Response(
		array_map(
			fn( $p ) => array(
				'path'     => hokkaido_path( get_permalink( $p ) ),
				'modified' => get_post_modified_time( 'c', true, $p ),
				'noindex'  => (bool) get_post_meta( $p->ID, 'seo_noindex', true ),
			),
			$posts
		)
	);
}

function hokkaido_rest_content( WP_REST_Request $request ) {
	$path = trim( (string) $request->get_param( 'path' ), '/' );
	$post = null;

	if ( '' === $path ) {
		$post = get_post( (int) get_option( 'page_on_front' ) );
	} else {
		$parts = explode( '/', $path );
		foreach ( hokkaido_content_types() as $type => $config ) {
			if ( 2 === count( $parts ) && $parts[0] === $config[2] ) {
				$post = get_page_by_path( $parts[1], OBJECT, $type );
			}
		}
		$post = $post ?? get_page_by_path( $path );
	}

	if ( ! $post || 'publish' !== $post->post_status || post_password_required( $post ) ) {
		return new WP_Error( 'not_found', 'Não encontrado', array( 'status' => 404 ) );
	}
	return new WP_REST_Response( hokkaido_entry( $post ) );
}

function hokkaido_rest_preview( WP_REST_Request $request ) {
	$post    = get_post( (int) $request['id'] );
	$allowed = array_merge( array( 'page' ), array_keys( hokkaido_content_types() ) );
	if ( ! $post || ! in_array( $post->post_type, $allowed, true ) ) {
		return new WP_Error( 'not_found', 'Não encontrado', array( 'status' => 404 ) );
	}
	$source   = $post;
	$autosave = wp_get_post_autosave( $post->ID );
	if ( $autosave && $autosave->post_modified_gmt > $post->post_modified_gmt ) {
		$source = $autosave;
	}
	return new WP_REST_Response( hokkaido_entry( $post, $source ) );
}

// Do not list user names to visitors.
add_filter(
	'rest_endpoints',
	function ( $endpoints ) {
		if ( ! is_user_logged_in() ) {
			unset( $endpoints['/wp/v2/users'], $endpoints['/wp/v2/users/(?P<id>[\\d]+)'] );
		}
		return $endpoints;
	}
);
