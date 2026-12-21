<?php
defined( 'ABSPATH' ) || exit;

/** Turn WordPress URLs into paths the front-end can use. Uploads keep their full URL. */
function hokkaido_path( string $url ): string {
	foreach ( array( home_url(), untrailingslashit( HOKKAIDO_FRONTEND_URL ) ) as $base ) {
		if ( ( $url === $base || str_starts_with( $url, $base . '/' ) ) && ! str_contains( $url, '/wp-content/' ) ) {
			$path = substr( $url, strlen( $base ) );
			return '' === $path ? '/' : $path;
		}
	}
	return $url;
}

function hokkaido_image( $image ): ?array {
	$id = is_array( $image ) ? (int) ( $image['ID'] ?? 0 ) : (int) $image;
	if ( ! $id ) {
		return null;
	}
	$src = wp_get_attachment_image_src( $id, 'full' );
	if ( ! $src ) {
		return null;
	}
	return array(
		'url'     => $src[0],
		'width'   => (int) $src[1],
		'height'  => (int) $src[2],
		'alt'     => (string) get_post_meta( $id, '_wp_attachment_image_alt', true ),
		'caption' => (string) wp_get_attachment_caption( $id ),
	);
}

function hokkaido_html( string $html ): string {
	return preg_replace_callback(
		'/href="([^"]+)"/',
		fn( $m ) => 'href="' . esc_url( hokkaido_path( html_entity_decode( $m[1] ) ) ) . '"',
		$html
	);
}

/** Walk any ACF value and make it front-end friendly. */
function hokkaido_clean( $value ) {
	if ( is_string( $value ) ) {
		return str_contains( $value, 'href="' ) ? hokkaido_html( $value ) : $value;
	}
	if ( ! is_array( $value ) ) {
		return $value;
	}
	if ( isset( $value['ID'], $value['mime_type'] ) ) {
		return str_starts_with( $value['mime_type'], 'image/' )
			? hokkaido_image( $value )
			: array(
				'url'  => $value['url'],
				'name' => $value['title'],
			);
	}
	if ( isset( $value['url'], $value['title'] ) && array_key_exists( 'target', $value ) ) {
		return array(
			'url'    => hokkaido_path( $value['url'] ),
			'title'  => $value['title'],
			'target' => $value['target'],
		);
	}
	return array_map( 'hokkaido_clean', $value );
}

function hokkaido_fields( $id ): array {
	$fields = function_exists( 'get_fields' ) ? get_fields( $id ) : array();
	return is_array( $fields ) ? $fields : array();
}

/** Short version of a content item, used in lists. */
function hokkaido_card( WP_Post $post ): array {
	$f    = hokkaido_fields( $post->ID );
	$card = array(
		'id'    => $post->ID,
		'title' => (string) ( empty( $f['titulo_cartao'] ) ? get_the_title( $post ) : $f['titulo_cartao'] ),
		'path'  => hokkaido_path( get_permalink( $post ) ),
		'image' => hokkaido_image( get_post_thumbnail_id( $post ) ),
		'ja'    => (string) ( $f['titulo_ja'] ?? '' ),
	);

	switch ( $post->post_type ) {
		case 'evento':
			$card += hokkaido_event_data( $f );
			break;
		case 'grupo':
			$card += array(
				'summary' => (string) ( $f['resumo'] ?? '' ),
				'art'     => hokkaido_image( $f['capa'] ?? 0 ),
				'color'   => (string) ( $f['capa_cor'] ?? '' ),
			);
			break;
		case 'galeria':
			$photos        = array_filter( (array) ( $f['fotos'] ?? array() ) );
			$card['image'] = $card['image'] ?? hokkaido_image( $photos[0] ?? 0 );
			$card += array(
				'summary' => (string) ( $f['resumo'] ?? '' ),
				'year'    => (string) ( $f['ano'] ?? '' ),
				'count'   => count( $photos ),
			);
			break;
		case 'jornal':
			$pages         = array_filter( (array) ( $f['paginas'] ?? array() ) );
			$card['image'] = $card['image'] ?? hokkaido_image( $pages[0] ?? 0 );
			$card += array(
				'number' => (string) ( $f['numero'] ?? '' ),
				'month'  => (string) ( $f['mes'] ?? '' ),
			);
			break;
	}
	return $card;
}

function hokkaido_event_data( array $f ): array {
	$start = (string) ( $f['data_inicio'] ?? '' );
	$end   = (string) ( $f['data_fim'] ?? '' );
	$last  = $end ? $end : $start;
	return array(
		'start'     => $start,
		'end'       => $end,
		'startTime' => (string) ( $f['hora_inicio'] ?? '' ),
		'endTime'   => (string) ( $f['hora_fim'] ?? '' ),
		'place'     => (string) ( $f['local'] ?? '' ),
		'price'     => (string) ( $f['entrada'] ?? '' ),
		'summary'   => (string) ( $f['resumo'] ?? '' ),
		'isPast'    => $last && $last < current_time( 'Y-m-d' ),
	);
}

function hokkaido_events( string $mode, int $limit ): array {
	$posts = get_posts(
		array(
			'post_type'   => 'evento',
			'numberposts' => -1,
			'meta_key'    => 'data_inicio',
			'orderby'     => 'meta_value',
			'order'       => 'ASC',
		)
	);
	$cards    = array_map( 'hokkaido_card', $posts );
	$upcoming = array_values( array_filter( $cards, fn( $c ) => ! $c['isPast'] ) );
	$past     = array_reverse( array_values( array_filter( $cards, fn( $c ) => $c['isPast'] ) ) );

	$items = match ( $mode ) {
		'proximos' => $upcoming,
		'passados' => $past,
		default    => array_merge( $upcoming, $past ),
	};
	return $limit > 0 ? array_slice( $items, 0, $limit ) : $items;
}

/** Items picked by hand, or every published item when nothing was picked. */
function hokkaido_items( string $type, $picked = null, int $limit = -1 ): array {
	$posts = array_filter( (array) $picked, fn( $p ) => $p instanceof WP_Post && 'publish' === $p->post_status );
	if ( ! $posts ) {
		$posts = get_posts(
			array(
				'post_type'   => $type,
				'numberposts' => $limit > 0 ? $limit : -1,
				'orderby'     => array(
					'menu_order' => 'ASC',
					'date'       => 'DESC',
				),
			)
		);
	}
	return array_map( 'hokkaido_card', array_values( $posts ) );
}

function hokkaido_sections( $rows ): array {
	$out = array();
	foreach ( (array) $rows as $row ) {
		if ( ! is_array( $row ) || ! empty( $row['ocultar'] ) ) {
			continue;
		}
		$layout = $row['acf_fc_layout'];
		$picked = $row['selecao'] ?? null;
		unset( $row['selecao'], $row['ocultar'], $row['acf_fc_layout'] );
		$section = array( 'layout' => $layout ) + hokkaido_clean( $row );

		switch ( $layout ) {
			case 'hero':
				$section['evento'] = empty( $row['mostrar_evento'] ) ? null : ( hokkaido_events( 'proximos', 1 )[0] ?? null );
				break;
			case 'eventos':
				$section['itens'] = hokkaido_events( (string) ( $row['modo'] ?? 'todos' ), (int) ( $row['quantidade'] ?? 0 ) );
				break;
			case 'grupos':
				$section['itens'] = hokkaido_items( 'grupo', $picked );
				break;
			case 'galerias':
				$section['itens'] = hokkaido_items( 'galeria', $picked );
				break;
			case 'jornais':
				$section['itens'] = hokkaido_items( 'jornal', null, (int) ( $row['quantidade'] ?? 0 ) );
				break;
		}
		$out[] = $section;
	}
	return $out;
}

/** Full version of a page or content item. $source is a revision when previewing. */
function hokkaido_entry( WP_Post $post, ?WP_Post $source = null ): array {
	$source = $source ?? $post;
	$f      = hokkaido_fields( $source->ID );
	$type   = 'page' === $post->post_type ? 'pagina' : $post->post_type;

	$entry = array(
		'id'       => $post->ID,
		'type'     => $type,
		'title'    => get_the_title( $source ),
		'path'     => hokkaido_path( get_permalink( $post ) ),
		'modified' => get_post_modified_time( 'c', true, $post ),
		'image'    => hokkaido_image( get_post_thumbnail_id( $post ) ),
		'seo'      => array(
			'title'       => (string) ( $f['seo_titulo'] ?? '' ),
			'description' => (string) ( $f['seo_descricao'] ?? '' ),
			'image'       => hokkaido_image( $f['seo_imagem'] ?? 0 ),
			'noindex'     => (bool) ( $f['seo_noindex'] ?? false ),
		),
	);
	$sections = hokkaido_sections( $f['secoes'] ?? array() );
	unset( $f['secoes'], $f['seo_titulo'], $f['seo_descricao'], $f['seo_imagem'], $f['seo_noindex'] );

	if ( 'evento' === $type ) {
		$entry += hokkaido_event_data( $f );
	}
	$entry['fields']   = hokkaido_clean( $f );
	$entry['sections'] = $sections;
	return $entry;
}
