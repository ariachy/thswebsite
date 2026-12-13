'use client';

import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { Shield, ArrowLeft } from 'lucide-react';

// ============================================
// Privacy Policy Content (all 4 languages)
// Kept inline for legal precision — separate from locale files
// ============================================

interface Section {
  title: string;
  content: string[];
}

const CONTENT: Record<string, { title: string; lastUpdated: string; intro: string; sections: Section[] }> = {
  en: {
    title: 'Privacy Policy',
    lastUpdated: 'Last updated: December 2026',
    intro: 'The Happy Salad ("we", "us", or "our") respects your privacy and is committed to protecting your personal data. This policy explains how we collect, use, and safeguard your information when you visit our website or use our services.',
    sections: [
      {
        title: '1. Information We Collect',
        content: [
          'We collect information you provide directly to us, including your name, email address, phone number, and message content when you submit our contact or catering inquiry forms.',
          'We may also collect technical data automatically, such as your IP address, browser type, device information, and pages visited. This data is collected only with your consent through cookies and similar technologies.',
        ],
      },
      {
        title: '2. How We Use Your Information',
        content: [
          'We use your personal data to respond to your inquiries, process catering requests, improve our website and services, send you relevant communications (only with your consent), and comply with legal obligations.',
          'We do not sell, rent, or share your personal information with third parties for marketing purposes.',
        ],
      },
      {
        title: '3. Cookies & Tracking',
        content: [
          'Our website uses cookies to enhance your browsing experience. We categorize cookies into three types:',
          'Necessary cookies: Required for the website to function properly. These cannot be disabled.',
          'Analytics cookies: Help us understand how visitors interact with our website (e.g., Google Analytics). These are only activated with your consent.',
          'Marketing cookies: Used to deliver relevant advertising (e.g., Meta Pixel). These are only activated with your consent.',
          'You can manage your cookie preferences at any time by clicking "Cookie Settings" in the website footer.',
        ],
      },
      {
        title: '4. Data Storage & Security',
        content: [
          'Your data is stored securely and we implement appropriate technical and organizational measures to protect it against unauthorized access, alteration, or destruction.',
          'Contact form submissions and catering inquiries are stored in our secure database and are only accessible to authorized staff members.',
        ],
      },
      {
        title: '5. Your Rights (GDPR)',
        content: [
          'Under the General Data Protection Regulation (GDPR), you have the right to access your personal data, request correction of inaccurate data, request deletion of your data, object to or restrict processing of your data, request data portability, and withdraw consent at any time.',
          'To exercise any of these rights, please use our contact form or reach us via the details in Section 9 below.',
        ],
      },
      {
        title: '6. Data Retention',
        content: [
          'We retain your personal data only for as long as necessary to fulfill the purposes for which it was collected. Contact form messages are retained for up to 12 months. Cookie consent preferences are stored for 1 year.',
          'Job applications sent through our Join us page, including any CV, are used only to consider you for a job at The Happy Salad and are seen only by the people who hire. They are kept for 6 months and then deleted automatically. You can ask us to delete yours sooner at any time.',
        ],
      },
      {
        title: '7. Third-Party Services',
        content: [
          'We may use third-party services that collect and process data on our behalf, including Google Analytics (website analytics), Meta Pixel (advertising), and delivery platforms such as Uber Eats and Glovo (order processing).',
          'Each third-party service operates under its own privacy policy. We encourage you to review their policies.',
        ],
      },
      {
        title: '8. Changes to This Policy',
        content: [
          'We may update this privacy policy from time to time. Any changes will be posted on this page with an updated revision date. We encourage you to review this policy periodically.',
        ],
      },
      {
        title: '9. Contact Us',
        content: [
          'If you have any questions about this privacy policy or our data practices, please contact us at:',
          'The Happy Salad · R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa · info [at] thehappysalad [dot] com',
        ],
      },
    ],
  },

  pt: {
    title: 'Política de Privacidade',
    lastUpdated: 'Última atualização: Dezembro 2026',
    intro: 'A The Happy Salad ("nós") respeita a sua privacidade e está empenhada em proteger os seus dados pessoais. Esta política explica como recolhemos, utilizamos e protegemos as suas informações quando visita o nosso site ou utiliza os nossos serviços.',
    sections: [
      {
        title: '1. Informação que Recolhemos',
        content: [
          'Recolhemos as informações que nos fornece diretamente, incluindo o seu nome, endereço de email, número de telefone e conteúdo da mensagem quando submete os nossos formulários de contacto ou pedidos de catering.',
          'Podemos também recolher dados técnicos automaticamente, como o seu endereço IP, tipo de navegador, informações do dispositivo e páginas visitadas. Estes dados são recolhidos apenas com o seu consentimento através de cookies e tecnologias similares.',
        ],
      },
      {
        title: '2. Como Utilizamos as Suas Informações',
        content: [
          'Utilizamos os seus dados pessoais para responder às suas questões, processar pedidos de catering, melhorar o nosso site e serviços, enviar-lhe comunicações relevantes (apenas com o seu consentimento) e cumprir obrigações legais.',
          'Não vendemos, alugamos nem partilhamos as suas informações pessoais com terceiros para fins de marketing.',
        ],
      },
      {
        title: '3. Cookies e Rastreamento',
        content: [
          'O nosso site utiliza cookies para melhorar a sua experiência de navegação. Categorizamos os cookies em três tipos:',
          'Cookies necessários: Necessários para o funcionamento do site. Não podem ser desativados.',
          'Cookies analíticos: Ajudam-nos a compreender como os visitantes interagem com o nosso site (ex.: Google Analytics). São ativados apenas com o seu consentimento.',
          'Cookies de marketing: Utilizados para publicidade relevante (ex.: Meta Pixel). São ativados apenas com o seu consentimento.',
          'Pode gerir as suas preferências de cookies a qualquer momento clicando em "Definições de Cookies" no rodapé do site.',
        ],
      },
      {
        title: '4. Armazenamento e Segurança de Dados',
        content: [
          'Os seus dados são armazenados de forma segura e implementamos medidas técnicas e organizacionais adequadas para os proteger contra acesso não autorizado, alteração ou destruição.',
          'As submissões de formulários de contacto e pedidos de catering são armazenados na nossa base de dados segura e são acessíveis apenas a funcionários autorizados.',
        ],
      },
      {
        title: '5. Os Seus Direitos (RGPD)',
        content: [
          'Ao abrigo do Regulamento Geral sobre a Proteção de Dados (RGPD), tem o direito de aceder aos seus dados pessoais, solicitar a correção de dados inexatos, solicitar a eliminação dos seus dados, opor-se ou restringir o tratamento dos seus dados, solicitar a portabilidade dos dados e retirar o consentimento a qualquer momento.',
          'Para exercer qualquer um destes direitos, utilize o nosso formulário de contacto ou contacte-nos através dos dados indicados na Secção 9 abaixo.',
        ],
      },
      {
        title: '6. Retenção de Dados',
        content: [
          'Conservamos os seus dados pessoais apenas pelo tempo necessário para cumprir os fins para os quais foram recolhidos. As mensagens do formulário de contacto são conservadas até 12 meses. As preferências de consentimento de cookies são armazenadas durante 1 ano.',
          'As candidaturas enviadas através da nossa página Trabalhe connosco, incluindo o CV, são usadas apenas para o considerar para uma vaga no The Happy Salad e só são vistas por quem recruta. São guardadas durante 6 meses e depois apagadas automaticamente. Pode pedir-nos que apaguemos a sua antes, a qualquer momento.',
        ],
      },
      {
        title: '7. Serviços de Terceiros',
        content: [
          'Podemos utilizar serviços de terceiros que recolhem e processam dados em nosso nome, incluindo Google Analytics (análise do site), Meta Pixel (publicidade) e plataformas de entrega como Uber Eats e Glovo (processamento de encomendas).',
          'Cada serviço de terceiros opera sob a sua própria política de privacidade. Encorajamos a revisão das suas políticas.',
        ],
      },
      {
        title: '8. Alterações a Esta Política',
        content: [
          'Podemos atualizar esta política de privacidade periodicamente. Quaisquer alterações serão publicadas nesta página com uma data de revisão atualizada. Encorajamos a revisão periódica desta política.',
        ],
      },
      {
        title: '9. Contacte-nos',
        content: [
          'Se tiver alguma questão sobre esta política de privacidade ou as nossas práticas de dados, contacte-nos em:',
          'The Happy Salad · R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa · info [at] thehappysalad [dot] com',
        ],
      },
    ],
  },

  fr: {
    title: 'Politique de Confidentialité',
    lastUpdated: 'Dernière mise à jour : Décembre 2026',
    intro: 'The Happy Salad ("nous") respecte votre vie privée et s\'engage à protéger vos données personnelles. Cette politique explique comment nous collectons, utilisons et protégeons vos informations lorsque vous visitez notre site web ou utilisez nos services.',
    sections: [
      {
        title: '1. Informations que Nous Collectons',
        content: [
          'Nous collectons les informations que vous nous fournissez directement, y compris votre nom, adresse email, numéro de téléphone et le contenu de votre message lorsque vous soumettez nos formulaires de contact ou de demande de traiteur.',
          'Nous pouvons également collecter automatiquement des données techniques, telles que votre adresse IP, type de navigateur, informations sur l\'appareil et pages visitées. Ces données ne sont collectées qu\'avec votre consentement via des cookies et technologies similaires.',
        ],
      },
      {
        title: '2. Comment Nous Utilisons Vos Informations',
        content: [
          'Nous utilisons vos données personnelles pour répondre à vos demandes, traiter les demandes de traiteur, améliorer notre site et nos services, vous envoyer des communications pertinentes (uniquement avec votre consentement) et respecter nos obligations légales.',
          'Nous ne vendons, ne louons ni ne partageons vos informations personnelles avec des tiers à des fins marketing.',
        ],
      },
      {
        title: '3. Cookies et Suivi',
        content: [
          'Notre site utilise des cookies pour améliorer votre expérience de navigation. Nous classons les cookies en trois catégories :',
          'Cookies nécessaires : Requis pour le fonctionnement du site. Ils ne peuvent pas être désactivés.',
          'Cookies analytiques : Nous aident à comprendre comment les visiteurs interagissent avec notre site (ex. : Google Analytics). Ils ne sont activés qu\'avec votre consentement.',
          'Cookies marketing : Utilisés pour la publicité pertinente (ex. : Meta Pixel). Ils ne sont activés qu\'avec votre consentement.',
          'Vous pouvez gérer vos préférences de cookies à tout moment en cliquant sur « Paramètres des cookies » dans le pied de page du site.',
        ],
      },
      {
        title: '4. Stockage et Sécurité des Données',
        content: [
          'Vos données sont stockées de manière sécurisée et nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour les protéger contre tout accès non autorisé, modification ou destruction.',
          'Les soumissions de formulaires de contact et les demandes de traiteur sont stockées dans notre base de données sécurisée et ne sont accessibles qu\'au personnel autorisé.',
        ],
      },
      {
        title: '5. Vos Droits (RGPD)',
        content: [
          'En vertu du Règlement Général sur la Protection des Données (RGPD), vous avez le droit d\'accéder à vos données personnelles, de demander la correction de données inexactes, de demander la suppression de vos données, de vous opposer ou de limiter le traitement de vos données, de demander la portabilité des données et de retirer votre consentement à tout moment.',
          'Pour exercer l\'un de ces droits, veuillez utiliser notre formulaire de contact ou nous contacter via les coordonnées indiquées à la Section 9 ci-dessous.',
        ],
      },
      {
        title: '6. Conservation des Données',
        content: [
          'Nous conservons vos données personnelles uniquement le temps nécessaire pour remplir les finalités pour lesquelles elles ont été collectées. Les messages du formulaire de contact sont conservés jusqu\'à 12 mois. Les préférences de consentement aux cookies sont stockées pendant 1 an.',
          'Les candidatures envoyées via notre page Rejoignez-nous, CV compris, servent uniquement à étudier votre candidature chez The Happy Salad et ne sont consultées que par les personnes chargées du recrutement. Elles sont conservées 6 mois, puis supprimées automatiquement. Vous pouvez nous demander de supprimer la vôtre plus tôt, à tout moment.',
        ],
      },
      {
        title: '7. Services Tiers',
        content: [
          'Nous pouvons utiliser des services tiers qui collectent et traitent des données en notre nom, notamment Google Analytics (analyse du site), Meta Pixel (publicité) et des plateformes de livraison comme Uber Eats et Glovo (traitement des commandes).',
          'Chaque service tiers opère sous sa propre politique de confidentialité. Nous vous encourageons à consulter leurs politiques.',
        ],
      },
      {
        title: '8. Modifications de Cette Politique',
        content: [
          'Nous pouvons mettre à jour cette politique de confidentialité de temps à autre. Toute modification sera publiée sur cette page avec une date de révision mise à jour. Nous vous encourageons à consulter périodiquement cette politique.',
        ],
      },
      {
        title: '9. Contactez-nous',
        content: [
          'Si vous avez des questions concernant cette politique de confidentialité ou nos pratiques en matière de données, contactez-nous à :',
          'The Happy Salad · R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa · info [at] thehappysalad [dot] com',
        ],
      },
    ],
  },

  it: {
    title: 'Informativa sulla Privacy',
    lastUpdated: 'Ultimo aggiornamento: Dicembre 2026',
    intro: 'The Happy Salad ("noi") rispetta la vostra privacy e si impegna a proteggere i vostri dati personali. Questa informativa spiega come raccogliamo, utilizziamo e proteggiamo le vostre informazioni quando visitate il nostro sito web o utilizzate i nostri servizi.',
    sections: [
      {
        title: '1. Informazioni che Raccogliamo',
        content: [
          'Raccogliamo le informazioni che ci fornite direttamente, inclusi nome, indirizzo email, numero di telefono e contenuto del messaggio quando inviate i nostri moduli di contatto o richieste di catering.',
          'Possiamo anche raccogliere automaticamente dati tecnici, come indirizzo IP, tipo di browser, informazioni sul dispositivo e pagine visitate. Questi dati vengono raccolti solo con il vostro consenso tramite cookie e tecnologie simili.',
        ],
      },
      {
        title: '2. Come Utilizziamo le Vostre Informazioni',
        content: [
          'Utilizziamo i vostri dati personali per rispondere alle vostre richieste, elaborare richieste di catering, migliorare il nostro sito e servizi, inviarvi comunicazioni pertinenti (solo con il vostro consenso) e adempiere agli obblighi legali.',
          'Non vendiamo, noleggiamo né condividiamo le vostre informazioni personali con terzi a fini di marketing.',
        ],
      },
      {
        title: '3. Cookie e Tracciamento',
        content: [
          'Il nostro sito utilizza cookie per migliorare la vostra esperienza di navigazione. Classifichiamo i cookie in tre categorie:',
          'Cookie necessari: Necessari per il funzionamento del sito. Non possono essere disattivati.',
          'Cookie analitici: Ci aiutano a capire come i visitatori interagiscono con il nostro sito (es.: Google Analytics). Vengono attivati solo con il vostro consenso.',
          'Cookie di marketing: Utilizzati per pubblicità pertinente (es.: Meta Pixel). Vengono attivati solo con il vostro consenso.',
          'Potete gestire le vostre preferenze sui cookie in qualsiasi momento cliccando su "Impostazioni Cookie" nel footer del sito.',
        ],
      },
      {
        title: '4. Conservazione e Sicurezza dei Dati',
        content: [
          'I vostri dati sono conservati in modo sicuro e implementiamo misure tecniche e organizzative adeguate per proteggerli da accessi non autorizzati, alterazioni o distruzioni.',
          'Le comunicazioni inviate tramite il modulo di contatto e le richieste di catering sono archiviate nel nostro database sicuro e sono accessibili solo al personale autorizzato.',
        ],
      },
      {
        title: '5. I Vostri Diritti (GDPR)',
        content: [
          'Ai sensi del Regolamento Generale sulla Protezione dei Dati (GDPR), avete il diritto di accedere ai vostri dati personali, richiedere la correzione di dati inesatti, richiedere la cancellazione dei vostri dati, opporvi o limitare il trattamento dei vostri dati, richiedere la portabilità dei dati e revocare il consenso in qualsiasi momento.',
          'Per esercitare uno di questi diritti, utilizzate il nostro modulo di contatto o contattateci tramite i dati indicati nella Sezione 9 qui sotto.',
        ],
      },
      {
        title: '6. Conservazione dei Dati',
        content: [
          'Conserviamo i vostri dati personali solo per il tempo necessario a soddisfare le finalità per cui sono stati raccolti. I messaggi del modulo di contatto vengono conservati fino a 12 mesi. Le preferenze di consenso ai cookie sono memorizzate per 1 anno.',
          'Le candidature inviate tramite la nostra pagina Lavora con noi, CV compreso, servono solo a valutarvi per un lavoro da The Happy Salad e sono viste solo da chi si occupa delle assunzioni. Sono conservate per 6 mesi e poi cancellate automaticamente. Potete chiederci di cancellare la vostra prima, in qualsiasi momento.',
        ],
      },
      {
        title: '7. Servizi di Terze Parti',
        content: [
          'Possiamo utilizzare servizi di terze parti che raccolgono ed elaborano dati per nostro conto, inclusi Google Analytics (analisi del sito), Meta Pixel (pubblicità) e piattaforme di consegna come Uber Eats e Glovo (elaborazione ordini).',
          'Ogni servizio di terze parti opera secondo la propria informativa sulla privacy. Vi incoraggiamo a consultare le loro politiche.',
        ],
      },
      {
        title: '8. Modifiche a Questa Informativa',
        content: [
          'Possiamo aggiornare questa informativa sulla privacy di tanto in tanto. Eventuali modifiche saranno pubblicate su questa pagina con una data di revisione aggiornata. Vi incoraggiamo a consultare periodicamente questa informativa.',
        ],
      },
      {
        title: '9. Contattaci',
        content: [
          'Per qualsiasi domanda su questa informativa sulla privacy o sulle nostre pratiche relative ai dati, contattateci a:',
          'The Happy Salad · R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa · info [at] thehappysalad [dot] com',
        ],
      },
    ],
  },
};

// ============================================
// Page Component
// ============================================

export default function PrivacyPage() {
  const locale = useLocale();
  const content = CONTENT[locale] || CONTENT.en;

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#CCE3C3]/15 to-white">
      {/* Hero */}
      <section className="bg-[#013036] pt-28 sm:pt-32 pb-10 sm:pb-14">
        <div className="section-container">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-[#F9AF17] transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{locale === 'pt' ? 'Voltar' : locale === 'fr' ? 'Retour' : locale === 'it' ? 'Indietro' : 'Back'}</span>
          </Link>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[#F9AF17]/20 border border-[#F9AF17]/30 flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#F9AF17]" />
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white">
              {content.title}
            </h1>
          </div>
          <p className="text-sm text-white/40">{content.lastUpdated}</p>
        </div>
      </section>

      {/* Content */}
      <section className="section-container py-10 sm:py-14 md:py-16">
        <div className="max-w-3xl">
          {/* Intro */}
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-10">
            {content.intro}
          </p>

          {/* Sections */}
          <div className="space-y-8 sm:space-y-10">
            {content.sections.map((section, i) => (
              <div key={i}>
                <h2 className="text-lg sm:text-xl font-bold text-[#013036] mb-3">
                  {section.title}
                </h2>
                <div className="space-y-3">
                  {section.content.map((paragraph, j) => (
                    <p key={j} className="text-sm sm:text-base text-gray-600 leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
