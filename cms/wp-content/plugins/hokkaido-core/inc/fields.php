<?php
defined( 'ABSPATH' ) || exit;

/*
 * Field groups live as JSON in /acf-json and can be edited in wp-admin.
 * They work with ACF Pro or with Secure Custom Fields (same code base).
 */
add_filter( 'acf/settings/load_json', fn( $paths ) => array_merge( (array) $paths, array( HOKKAIDO_DIR . 'acf-json' ) ) );
add_filter( 'acf/settings/save_json', fn() => HOKKAIDO_DIR . 'acf-json' );

add_action(
	'acf/init',
	function () {
		if ( ! function_exists( 'acf_add_options_page' ) ) {
			return;
		}
		acf_add_options_page(
			array(
				'page_title'      => 'Configurações do site',
				'menu_title'      => 'Site Hokkaido',
				'menu_slug'       => 'hokkaido-site',
				'capability'      => 'edit_pages',
				'icon_url'        => 'dashicons-admin-customizer',
				'position'        => 3,
				'redirect'        => false,
				'update_button'   => 'Salvar',
				'updated_message' => 'Configurações salvas.',
			)
		);
	}
);

add_action(
	'admin_notices',
	function () {
		if ( ! function_exists( 'acf_add_options_page' ) ) {
			echo '<div class="notice notice-error"><p>O site precisa do <strong>ACF Pro</strong> ou do <strong>Secure Custom Fields</strong> ativo.</p></div>';
		}
	}
);
