import React from 'react';

import './styles/Footer.scss';

const Footer = () => {
  return (
    <footer className="footer">

      <div className="footer__identity">
        <h2>
          Anton Gorbach
          <span>TATUADOR Y MODIFICADOR CORPORAL</span>
        </h2>
      </div>

      <div className="footer__address">
        <span>Estudio</span>
        <p>
          13 Poniente #102 Col. El Carmen Puebla, Pue.
          <br />
          México
        </p>
      </div>

      <div className="footer__social">
        <a
          href="https://www.instagram.com/antongorbach?utm_source=ig_web_button_share_sheet&dmpr=ZDNlZDc0MzIxNw=="
          target="https://www.instagram.com/antongorbach?utm_source=ig_web_button_share_sheet&dmpr=ZDNlZDc0MzIxNw=="
          rel="noopener noreferrer"
          aria-label="Instagram"
        >
          <img src="/instagram_icon.png" alt="Instagram" />
        </a>

        <a
          href="https://www.facebook.com/anton.gorbach.2025"
          target="https://www.facebook.com/anton.gorbach.2025"
          rel="noopener noreferrer"
          aria-label="Facebook"
        >
          <img src="/facebook_icon.png" alt="Facebook" />
        </a>

        <a
          href="https://www.tiktok.com/@antongorbach"
          target="https://www.tiktok.com/@antongorbach"
          rel="noopener noreferrer"
          aria-label="TikTok"
        >
          <img src="/tiktok_icon.png" alt="TikTok" />
        </a>
      </div>

    </footer>
  );
};

export default Footer;