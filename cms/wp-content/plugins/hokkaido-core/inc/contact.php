<?php
defined( 'ABSPATH' ) || exit;

/** Saves the message in wp-admin and e-mails it. Only the front-end server can call this. */
function hokkaido_rest_contact( WP_REST_Request $request ) {
	$name    = mb_substr( sanitize_text_field( (string) $request['name'] ), 0, 120 );
	$email   = sanitize_email( (string) $request['email'] );
	$phone   = mb_substr( sanitize_text_field( (string) $request['phone'] ), 0, 40 );
	$subject = mb_substr( sanitize_text_field( (string) $request['subject'] ), 0, 120 );
	$message = mb_substr( sanitize_textarea_field( (string) $request['message'] ), 0, 5000 );

	if ( '' === $name || ! is_email( $email ) || '' === $message ) {
		return new WP_Error( 'invalid', 'Dados inválidos', array( 'status' => 422 ) );
	}

	$key  = 'hokkaido_contact_' . md5( (string) $request['ip'] . wp_salt() );
	$sent = (int) get_transient( $key );
	// Without a visitor address everyone shares one counter, so the limit is higher.
	if ( $sent >= ( '' === (string) $request['ip'] ? 30 : 5 ) ) {
		return new WP_Error( 'too_many', 'Muitas mensagens', array( 'status' => 429 ) );
	}
	set_transient( $key, $sent + 1, HOUR_IN_SECONDS );

	$title = ( $subject ? $subject : 'Contato' ) . ' - ' . $name;
	$id    = wp_insert_post(
		wp_slash(
			array(
				'post_type'    => 'mensagem',
				'post_status'  => 'private',
				'post_title'   => $title,
				'post_content' => $message,
				'meta_input'   => compact( 'name', 'email', 'phone', 'subject' ),
			)
		),
		true
	);
	if ( is_wp_error( $id ) ) {
		return new WP_Error( 'failed', 'Não foi possível salvar', array( 'status' => 500 ) );
	}

	$to = function_exists( 'get_field' ) ? (string) get_field( 'form_destino', 'option' ) : '';
	wp_mail(
		is_email( $to ) ? $to : get_option( 'admin_email' ),
		'[Site] ' . $title,
		"Nome: $name\nE-mail: $email\nTelefone: $phone\nAssunto: $subject\n\n$message",
		array( 'Reply-To: ' . $email )
	);
	return new WP_REST_Response( array( 'ok' => true ), 201 );
}

// A local copy of the site must never e-mail the real association.
if ( 'local' === wp_get_environment_type() ) {
	add_filter( 'pre_wp_mail', '__return_true' );
}

add_action(
	'add_meta_boxes_mensagem',
	function () {
		add_meta_box(
			'hokkaido-mensagem',
			'Mensagem',
			function ( WP_Post $post ) {
				$labels = array(
					'name'    => 'Nome',
					'email'   => 'E-mail',
					'phone'   => 'Telefone',
					'subject' => 'Assunto',
				);
				foreach ( $labels as $key => $label ) {
					printf( '<p><strong>%s:</strong> %s</p>', esc_html( $label ), esc_html( get_post_meta( $post->ID, $key, true ) ) );
				}
				echo '<hr>' . wp_kses_post( wpautop( esc_html( $post->post_content ) ) );
			},
			'mensagem'
		);
	}
);
