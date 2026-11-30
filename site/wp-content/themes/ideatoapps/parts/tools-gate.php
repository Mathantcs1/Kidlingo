<?php
/**
 * The sign-up card shown instead of the members-only KDP tools (/tools/kdp/). Same honest, free, double opt-in sign-up as the
 * subscriber-only articles: the form posts to the existing newsletter endpoint through assets/js/forms.js. While the newsletter
 * sign-up is switched off there is no form, only a short notice, so nobody is sent to a form that cannot work.
 *
 * @package IdeaToApps
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ideatoapps_signup_on = function_exists( 'ideatoapps_newsletter_enabled' ) && ideatoapps_newsletter_enabled();
?>
<article class="section page" data-testid="tools-gate">
	<div class="container container--narrow">
		<section class="gate-card" aria-labelledby="tools-gate-title">
			<h1 id="tools-gate-title" class="gate-card__title"><?php esc_html_e( 'Free KDP tools for subscribers', 'ideatoapps' ); ?></h1>
			<p><?php esc_html_e( 'A cover creator with KDP guides, a PDF to JPEG/PNG converter, a cover file checker, a royalty calculator and a metadata checker. They run in your browser and nothing you open in them is uploaded.', 'ideatoapps' ); ?></p>
			<?php if ( $ideatoapps_signup_on ) : ?>
				<p><?php esc_html_e( 'The tools are for newsletter subscribers. Joining is free.', 'ideatoapps' ); ?></p>
				<ul class="gate-card__facts">
					<li><?php esc_html_e( 'We send you a confirmation email first.', 'ideatoapps' ); ?></li>
					<li><?php esc_html_e( 'Nothing else is sent until you confirm.', 'ideatoapps' ); ?></li>
					<li><?php esc_html_e( 'After you confirm, the tools open in the browser where you open the confirmation link.', 'ideatoapps' ); ?></li>
					<li><?php esc_html_e( 'You can unsubscribe at any time, and the tools lock again.', 'ideatoapps' ); ?></li>
				</ul>
				<form class="newsletter__form" method="post" action="<?php echo esc_url( rest_url( 'ideatoapps/v1/newsletter' ) ); ?>" data-ideatoapps-form data-nonce-url="<?php echo esc_url( rest_url( 'ideatoapps/v1/nonce' ) ); ?>" data-nonce="<?php echo esc_attr( wp_create_nonce( 'wp_rest' ) ); ?>">
					<label for="tools-email"><?php esc_html_e( 'Email address', 'ideatoapps' ); ?></label>
					<div class="newsletter__row">
						<input class="field" type="email" id="tools-email" name="email" autocomplete="email" required data-testid="tools-email">
						<?php ideatoapps_part( 'button', array( 'label' => __( 'Subscribe', 'ideatoapps' ), 'type' => 'submit' ) ); ?>
					</div>
					<div class="check">
						<input type="checkbox" id="tools-consent" name="consent" value="1" required>
						<label for="tools-consent"><?php esc_html_e( 'I want to join the IdeaToApps newsletter list, and I agree that IdeaToApps stores my email address for it. I can unsubscribe or have it deleted at any time.', 'ideatoapps' ); ?></label>
					</div>
					<p class="form__status" data-form-status role="status" aria-live="polite" data-testid="form-status" id="tools-status"></p>
				</form>
				<noscript><p class="newsletter__note"><?php esc_html_e( 'Turn on JavaScript to join the list.', 'ideatoapps' ); ?></p></noscript>
				<?php if ( function_exists( 'ideatoapps_reader_link_form_html' ) ) : ?>
					<h2 class="gate-card__subtitle"><?php esc_html_e( 'Already subscribed?', 'ideatoapps' ); ?></h2>
					<p><?php esc_html_e( 'On a new device or after clearing cookies, we can email you a one-time link that unlocks the tools.', 'ideatoapps' ); ?></p>
					<?php echo ideatoapps_reader_link_form_html( 0, 'tools-link' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by the plugin. ?>
				<?php endif; ?>
			<?php else : ?>
				<p data-testid="tools-gate-soon"><?php esc_html_e( 'The tools open to subscribers soon. Check back shortly.', 'ideatoapps' ); ?></p>
			<?php endif; ?>
		</section>
	</div>
</article>
