<?php
defined( 'ABSPATH' ) || exit;

/** Public content types: post type => [plural, singular, url base, icon, feminine]. */
function hokkaido_content_types(): array {
	return array(
		'evento'  => array( 'Eventos', 'Evento', 'eventos', 'dashicons-calendar-alt', false ),
		'grupo'   => array( 'Grupos', 'Grupo', 'grupos', 'dashicons-groups', false ),
		'galeria' => array( 'Galerias', 'Galeria', 'galerias', 'dashicons-format-gallery', true ),
		'jornal'  => array( 'Jornal Geppo', 'Edição', 'jornal', 'dashicons-media-document', true ),
	);
}

function hokkaido_register_post_types(): void {
	$position = 21;
	foreach ( hokkaido_content_types() as $type => [ $plural, $singular, $slug, $icon, $feminine ] ) {
		$new = $feminine ? 'Nova' : 'Novo';
		register_post_type(
			$type,
			array(
				'labels'        => array(
					'name'          => $plural,
					'singular_name' => $singular,
					'menu_name'     => $plural,
					'add_new'       => "Adicionar $singular",
					'add_new_item'  => "$new $singular",
					'edit_item'     => "Editar $singular",
					'new_item'      => "$new $singular",
					'view_item'     => "Ver $singular",
					'search_items'  => "Buscar em $plural",
					'not_found'     => 'Nada encontrado',
				),
				'public'        => true,
				'show_in_rest'  => false,
				'has_archive'   => false,
				'menu_icon'     => $icon,
				'menu_position' => $position++,
				'rewrite'       => array(
					'slug'       => $slug,
					'with_front' => false,
				),
				'supports'      => array( 'title', 'thumbnail', 'revisions', 'page-attributes' ),
			)
		);
	}

	register_post_type(
		'mensagem',
		array(
			'labels'          => array(
				'name'          => 'Mensagens',
				'singular_name' => 'Mensagem',
				'edit_item'     => 'Mensagem recebida',
				'not_found'     => 'Nenhuma mensagem',
			),
			'public'          => false,
			'show_ui'         => true,
			'menu_icon'       => 'dashicons-email',
			'menu_position'   => 26,
			'supports'        => array( 'title' ),
			'capability_type' => 'page',
			'map_meta_cap'    => true,
			'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
		)
	);
}
add_action( 'init', 'hokkaido_register_post_types' );

add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'menus' );
		add_theme_support( 'html5', array( 'gallery', 'caption' ) );
		register_nav_menus(
			array(
				'principal' => 'Menu principal',
				'rodape'    => 'Menu do rodapé',
			)
		);
	}
);
