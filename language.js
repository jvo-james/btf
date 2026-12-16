(() => {
  const translations = {
    en: {
      'nav.new':'New Arrivals','nav.clothing':'Clothing','nav.shirts':'Shirts','nav.sweatshirts':'Sweatshirts','nav.story':'Our Story',
      'home.hero.subtitle':'For those who choose their own direction.','home.hero.cta':'Shop the collection','home.intro.kicker':'A POINT OF VIEW','home.intro.title':'Confidence is\nbuilt from within.','home.intro.p1':'BORNTOFLEX is for people who know their story is still being written. People who put in the work, stand by what they believe and never let the crowd decide who they should be.','home.intro.p2':'It is not about showing off. It is about knowing what you have overcome and being proud of the person you are becoming.','home.intro.link':'Discover BORNTOFLEX','home.collection.kicker':'THE FIRST COLLECTION','home.collection.title':'Made for the\nones who move\ntheir own way.','home.collection.body':'Every piece begins with a point of view. Discover the first BORNTOFLEX collection and the attitude behind it.','home.collection.link':'Explore the collection','home.wardrobe.kicker':'THE WARDROBE','home.wardrobe.title':'Find your place\nin the collection.','home.view':'View everything','home.shirts.kicker':'THE ESSENTIALS','home.shirts.title':'Signature Shirts','home.shirts.link':'Shop shirts','home.sweatshirts.kicker':'COMING SOON','home.sweatshirts.title':'Statement Sweatshirts','home.sweatshirts.link':'Discover the story','home.world.kicker':'THE MINDSET','home.world.title':'Our World','home.world.link':'Get to know us','home.wide.title':'Made for your\nown kind of journey.','home.wide.link':'See the collection','home.last.kicker':'THE IDEA IS SIMPLE','home.last.title':'Be proud of\nwho you are becoming.','home.last.link':'Shop BORNTOFLEX','home.news.kicker':'STAY IN THE KNOW','home.news.title':'News from\nBORNTOFLEX.','home.news.emailLabel':'Your email address','home.news.placeholder':'Email address','home.news.button':'Subscribe','home.news.note':'News on new collections, releases and stories.',
      'footer.tagline':'Born with a vision.\nBuilt with confidence.','footer.customer':'Customer Care','footer.contact':'Contact','footer.delivery':'Delivery information','footer.returns':'Returns','footer.explore':'Explore','footer.shop':'Shop all','footer.about':'About','footer.story':'Our story','footer.mindset':'The BORNTOFLEX mindset','footer.getintouch':'Get in touch','footer.ghana':'Ghana','footer.netherlands':'Netherlands','footer.credit':'Website by JVO_WEB','footer.terms':'Terms','footer.privacy':'Privacy',
      'drawer.bag':'Your shopping bag','drawer.empty':'Your bag is currently empty.','drawer.explore':'Explore the collection','drawer.subtotal':'Subtotal','drawer.fees':'Delivery and processing fee are calculated at checkout.','drawer.checkout':'Continue to checkout','drawer.continue':'Continue shopping','drawer.searchTitle':'Search BORNTOFLEX','drawer.searchPlaceholder':'Search the collection','drawer.searchSuggestions':'Popular searches: shirts, sweatshirts, black, white','drawer.find':'FIND YOUR PIECE','drawer.remove':'Remove',
      'shop.breadcrumb':'CLOTHING','shop.kicker':'THE BORNTOFLEX WARDROBE','shop.title':'Clothing','shop.intro':'Explore the pieces currently available and the collections on their way. The wardrobe will keep growing.','shop.all':'All pieces','shop.accessories':'Accessories','shop.filter':'Filter & sort','shop.currency':'PRICES SHOWN IN GHS AND EUR','shop.white':'White','shop.black':'Black','shop.cream':'Cream','shop.coming':'Coming soon','shop.future.kicker':'THE WARDROBE IS GROWING','shop.future.title':'More collections\nwill find their place here.','shop.future.body':'New clothing, accessories and other pieces will be added as they arrive.','filter.title':'Filter & sort','filter.sort':'Sort by','filter.recommended':'Recommended','filter.price':'Price: Low to high','filter.colour':'Colour','filter.availability':'Availability','filter.available':'Available now','filter.clear':'Clear all','filter.apply':'View results','shop.piece':'piece','shop.pieces':'pieces','shop.results':'Search results for',
      'product.clothing':'Clothing','product.each':'Each','product.totalFor':'Total for','product.colour':'Colour','product.size':'Size','product.sizeGuide':'Size guide','product.sizeError':'Please choose a size.','product.quantity':'Quantity','product.add':'ADD TO BAG','product.delivery':'Delivery details are shown at checkout.','product.about':'About this piece','product.details':'Product details','product.deliveryReturns':'Delivery & returns','product.care':'Care','product.shortShirt':'An everyday essential with a point of view.','product.shortSweat':'A design about the strength it takes to keep going.','product.coming':'Coming soon','product.comingBody':'We will share the release details when this piece is ready.','product.back':'Back to the collection','product.storyKicker':'THE STORY BEHIND THE DESIGN','product.storyTitle':'More than\na fashion piece.','product.more':'More from BORNTOFLEX','product.moreLink':'Shop all pieces','product.guideTitle':'Find your fit','product.guide':'Choose the size that feels right for you. For sizing help, contact BORNTOFLEX before placing your order.','product.small':'Small','product.medium':'Medium','product.large':'Large','product.extraLarge':'Extra Large','product.xxLarge':'XX Large',
      'checkout.back':'Back to shopping','checkout.kicker':'BORNTOFLEX','checkout.title':'Checkout','checkout.subtitle':'Enter your details for delivery.','checkout.contact':'Contact details','checkout.email':'Email address','checkout.phoneCountry':'Phone country code','checkout.phone':'Phone number','checkout.first':'First name','checkout.last':'Last name','checkout.deliveryAddress':'Delivery address','checkout.country':'Country / region','checkout.countryPrompt':'Choose your delivery country','checkout.delivery':'Delivery','checkout.deliveryTitle':'Delivery to your address','checkout.deliveryNote':'The delivery fee will be estimated after checkout once your location has been confirmed.','checkout.noteLabel':'Delivery note','checkout.optional':'(optional)','checkout.notePlaceholder':'Directions for delivery','checkout.summary':'Order summary','checkout.yourBag':'YOUR BAG','checkout.subtotal':'Subtotal','checkout.fee':'Processing fee','checkout.deliveryFee':'Delivery','checkout.deliveryEstimate':'Estimated after checkout','checkout.total':'Total','checkout.summaryFoot':'Delivery will be added once your location has been confirmed.','checkout.pay':'CONTINUE TO PAYMENT','checkout.confirm':'Your order summary will be confirmed before payment.','checkout.help':'Need help? Contact us','checkout.address':'Street address','checkout.address2':'Apartment, suite, unit or landmark','checkout.city':'City / town','checkout.region':'Region','checkout.state':'State','checkout.postal':'Postal code','checkout.house':'House number','checkout.province':'Province','checkout.selectRegion':'Select a region','checkout.selectState':'Select a state','checkout.selectProvince':'Select a province','checkout.otherAddress':'Address line 1','checkout.otherInfo':'Address line 2','checkout.empty':'Your bag is empty. Return to the collection.','checkout.saved':'Order details saved.','checkout.notLive':'Paystack has not yet been connected to a live merchant account. Add the merchant\'s public key and a secure payment endpoint to accept payments.','checkout.return':'Return to shop','checkout.emptyAlert':'Your bag is empty. Please return to the collection.','checkout.thanks':'Thank you. Your order details have been saved locally.',
      'checkout.regions.ghana':'Ghana region','checkout.regions.nl':'Province','checkout.regions.us':'State','checkout.quantity':'Quantity','checkout.emptyReturn':'Return to the collection'
    },
    nl: {
      'nav.new':'Nieuw binnen','nav.clothing':'Kleding','nav.shirts':'Shirts','nav.sweatshirts':'Sweatshirts','nav.story':'Ons verhaal',
      'home.hero.subtitle':'Voor mensen die hun eigen richting kiezen.','home.hero.cta':'Shop de collectie','home.intro.kicker':'EEN EIGEN VISIE','home.intro.title':'Zelfvertrouwen\nkomt van binnenuit.','home.intro.p1':'BORNTOFLEX is er voor mensen die weten dat hun verhaal nog wordt geschreven. Mensen die hard werken, achter hun overtuigingen staan en de menigte nooit laten bepalen wie ze moeten zijn.','home.intro.p2':'Het gaat niet om opscheppen. Het gaat erom te weten wat je hebt overwonnen en trots te zijn op de persoon die je aan het worden bent.','home.intro.link':'Ontdek BORNTOFLEX','home.collection.kicker':'DE EERSTE COLLECTIE','home.collection.title':'Gemaakt voor\nmensen die hun\neigen weg gaan.','home.collection.body':'Elk kledingstuk begint met een eigen visie. Ontdek de eerste BORNTOFLEX-collectie en de houding erachter.','home.collection.link':'Ontdek de collectie','home.wardrobe.kicker':'DE GARDEROBE','home.wardrobe.title':'Vind jouw plek\nin de collectie.','home.view':'Bekijk alles','home.shirts.kicker':'DE BASISSTUKKEN','home.shirts.title':'Signature-shirts','home.shirts.link':'Shop shirts','home.sweatshirts.kicker':'BINNENKORT','home.sweatshirts.title':'Statement-sweatshirts','home.sweatshirts.link':'Ontdek het verhaal','home.world.kicker':'DE MINDSET','home.world.title':'Onze wereld','home.world.link':'Leer ons kennen','home.wide.title':'Gemaakt voor jouw\neigen reis.','home.wide.link':'Bekijk de collectie','home.last.kicker':'HET IDEE IS EENVOUDIG','home.last.title':'Wees trots op\nwie je aan het worden bent.','home.last.link':'Shop BORNTOFLEX','home.news.kicker':'BLIJF OP DE HOOGTE','home.news.title':'Nieuws van\nBORNTOFLEX.','home.news.emailLabel':'Je e-mailadres','home.news.placeholder':'E-mailadres','home.news.button':'Inschrijven','home.news.note':'Nieuws over nieuwe collecties, releases en verhalen.',
      'footer.tagline':'Geboren met een visie.\nGebouwd op zelfvertrouwen.','footer.customer':'Klantenservice','footer.contact':'Contact','footer.delivery':'Leveringsinformatie','footer.returns':'Retourneren','footer.explore':'Ontdek','footer.shop':'Alles bekijken','footer.about':'Over ons','footer.story':'Ons verhaal','footer.mindset':'De BORNTOFLEX-mindset','footer.getintouch':'Neem contact op','footer.ghana':'Ghana','footer.netherlands':'Nederland','footer.credit':'Website door JVO_WEB','footer.terms':'Voorwaarden','footer.privacy':'Privacy',
      'drawer.bag':'Je winkelmand','drawer.empty':'Je winkelmand is momenteel leeg.','drawer.explore':'Ontdek de collectie','drawer.subtotal':'Subtotaal','drawer.fees':'Verzend- en verwerkingskosten worden bij het afrekenen berekend.','drawer.checkout':'Verder naar afrekenen','drawer.continue':'Verder winkelen','drawer.searchTitle':'Zoek BORNTOFLEX','drawer.searchPlaceholder':'Zoek in de collectie','drawer.searchSuggestions':'Populaire zoekopdrachten: shirts, sweatshirts, zwart, wit','drawer.find':'VIND JOUW ITEM','drawer.remove':'Verwijderen',
      'shop.breadcrumb':'KLEDING','shop.kicker':'DE BORNTOFLEX-GARDEROBE','shop.title':'Kleding','shop.intro':'Ontdek de beschikbare items en de collecties die eraan komen. De garderobe blijft groeien.','shop.all':'Alle items','shop.accessories':'Accessoires','shop.filter':'Filteren en sorteren','shop.currency':'PRIJZEN IN GHS EN EUR','shop.white':'Wit','shop.black':'Zwart','shop.cream':'Crème','shop.coming':'Binnenkort','shop.future.kicker':'DE GARDEROBE GROEIT','shop.future.title':'Meer collecties\nkrijgen hier hun plek.','shop.future.body':'Nieuwe kleding, accessoires en andere items worden toegevoegd zodra ze beschikbaar zijn.','filter.title':'Filteren en sorteren','filter.sort':'Sorteren op','filter.recommended':'Aanbevolen','filter.price':'Prijs: laag naar hoog','filter.colour':'Kleur','filter.availability':'Beschikbaarheid','filter.available':'Nu beschikbaar','filter.clear':'Alles wissen','filter.apply':'Resultaten bekijken','shop.piece':'item','shop.pieces':'items','shop.results':'Zoekresultaten voor',
      'product.clothing':'Kleding','product.each':'Per stuk','product.totalFor':'Totaal voor','product.colour':'Kleur','product.size':'Maat','product.sizeGuide':'Maattabel','product.sizeError':'Kies een maat.','product.quantity':'Aantal','product.add':'IN WINKELMAND','product.delivery':'Leveringsinformatie staat bij het afrekenen.','product.about':'Over dit item','product.details':'Productdetails','product.deliveryReturns':'Levering en retourneren','product.care':'Onderhoud','product.shortShirt':'Een dagelijkse essential met een eigen visie.','product.shortSweat':'Een ontwerp over de kracht om door te blijven gaan.','product.coming':'Binnenkort','product.comingBody':'We delen de releasedetails zodra dit item klaar is.','product.back':'Terug naar de collectie','product.storyKicker':'HET VERHAAL ACHTER HET ONTWERP','product.storyTitle':'Meer dan\neen kledingstuk.','product.more':'Meer van BORNTOFLEX','product.moreLink':'Bekijk alle items','product.guideTitle':'Vind jouw maat','product.guide':'Kies de maat die goed voelt. Neem voor hulp met maten contact op met BORNTOFLEX voordat je bestelt.','product.small':'Klein','product.medium':'Gemiddeld','product.large':'Groot','product.extraLarge':'Extra groot','product.xxLarge':'XX groot',
      'checkout.back':'Terug naar de winkel','checkout.kicker':'BORNTOFLEX','checkout.title':'Afrekenen','checkout.subtitle':'Vul je gegevens in voor de bezorging.','checkout.contact':'Contactgegevens','checkout.email':'E-mailadres','checkout.phoneCountry':'Landcode telefoonnummer','checkout.phone':'Telefoonnummer','checkout.first':'Voornaam','checkout.last':'Achternaam','checkout.deliveryAddress':'Bezorgadres','checkout.country':'Land / regio','checkout.countryPrompt':'Kies je bezorgland','checkout.delivery':'Bezorging','checkout.deliveryTitle':'Bezorging op jouw adres','checkout.deliveryNote':'De bezorgkosten worden na het afrekenen geschat zodra je locatie is bevestigd.','checkout.noteLabel':'Bezorgnotitie','checkout.optional':'(optioneel)','checkout.notePlaceholder':'Aanwijzingen voor de bezorging','checkout.summary':'Besteloverzicht','checkout.yourBag':'JE WINKELMAND','checkout.subtotal':'Subtotaal','checkout.fee':'Verwerkingskosten','checkout.deliveryFee':'Bezorging','checkout.deliveryEstimate':'Wordt na afrekenen geschat','checkout.total':'Totaal','checkout.summaryFoot':'De bezorgkosten worden toegevoegd zodra je locatie is bevestigd.','checkout.pay':'DOORGAAN NAAR BETALING','checkout.confirm':'Je bestelling wordt vóór betaling bevestigd.','checkout.help':'Hulp nodig? Neem contact op','checkout.address':'Straatnaam','checkout.address2':'Appartement, verdieping, unit of herkenningspunt','checkout.city':'Stad / plaats','checkout.region':'Regio','checkout.state':'Staat','checkout.postal':'Postcode','checkout.house':'Huisnummer','checkout.province':'Provincie','checkout.selectRegion':'Selecteer een regio','checkout.selectState':'Selecteer een staat','checkout.selectProvince':'Selecteer een provincie','checkout.otherAddress':'Adresregel 1','checkout.otherInfo':'Adresregel 2','checkout.empty':'Je winkelmand is leeg. Ga terug naar de collectie.','checkout.saved':'Bestelgegevens opgeslagen.','checkout.notLive':'Paystack is nog niet gekoppeld aan een live verkopersaccount. Voeg de publieke sleutel van de verkoper en een beveiligd betalingseindpunt toe om betalingen te accepteren.','checkout.return':'Terug naar de winkel','checkout.emptyAlert':'Je winkelmand is leeg. Ga terug naar de collectie.','checkout.thanks':'Bedankt. Je bestelgegevens zijn lokaal opgeslagen.','checkout.regions.ghana':'Regio Ghana','checkout.regions.nl':'Provincie','checkout.regions.us':'Staat','checkout.quantity':'Aantal','checkout.emptyReturn':'Terug naar de collectie'
    }
  };


  Object.assign(translations.en, {
    'title.home':'BORNTOFLEX | Clothing with a point of view',
    'title.shop':'Clothing | BORNTOFLEX',
    'title.product':'Product | BORNTOFLEX',
    'title.checkout':'Checkout | BORNTOFLEX',
    'home.hero.title':'Born to be\ndifferent.',
    'home.mindset':'The BORNTOFLEX mindset',
    'common.home':'Home', 'common.close':'Close', 'common.search':'Search', 'common.menu':'Open navigation', 'common.mainNav':'Main navigation',
    'common.previous':'Previous image', 'common.next':'Next image',
    'currency.ghanaPrice':'GHANA PRICE', 'currency.euroPrice':'EURO PRICE',
    'currency.note':'Two local price references, shown together for clarity.',
    'shop.collection':'The collection', 'shop.inCollection':'in the collection',
    'shop.product.shirt':'Signature Shirt', 'shop.product.sweatshirt':'Statement Sweatshirt',
    'shop.home':'HOME', 'shop.search':'Search',
    'product.shirtTitle':'Signature Shirt', 'product.sweatshirtTitle':'Statement Sweatshirt',
    'product.desc.shirt':'An everyday essential with a point of view.',
    'product.desc.sweatshirt':'A design about the strength it takes to keep going.',
    'product.body.shirt':'The BORNTOFLEX Signature Shirt carries the spirit of the brand: individuality, confidence and the courage to take your own path. A graphic statement for everyday dressing.',
    'product.details.shirt':'BORNTOFLEX Signature Shirt. Available in black and white.',
    'product.delivery.body':'Delivery fees and estimated arrival times are confirmed at checkout. Contact BORNTOFLEX for assistance.',
    'product.care.body':'Wash inside out with similar colours. Avoid ironing directly over printed artwork.',
    'product.weights.title':'The weights',
    'product.weights.body':'They represent hard work, pressure, sacrifice and the weight of responsibility. Strength is built through resistance.',
    'product.fist.title':'The wrapped fist',
    'product.fist.body':'It represents preparation, determination, courage and the willingness to keep fighting despite the pain.',
    'product.climb.title':'The climb',
    'product.climb.body':'The man walking up the stairs represents progress, personal growth and the journey towards a better future. Every step matters, even when nobody is watching.',
    'product.words.title':'The words',
    'product.words.body':'“Discipline over everything” is a reminder that motivation comes and goes, while discipline keeps you moving. “I am more than addiction” speaks to the truth that past mistakes and personal battles do not define an entire identity.',
    'product.breaking.title':'Breaking free',
    'product.breaking.body':'The broken chains symbolise freedom from limitations, toxic habits and past mistakes. “Craving fear / escape” points to the difficult realities people must face rather than run from.',
    'product.story.closing':'The message is simple: your struggles are part of your story, but they are not your identity. You are bigger than your pain, stronger than your circumstances and capable of becoming everything you dreamed of.',
    'product.story.intro':'This BORNTOFLEX sweatshirt represents struggle, discipline, self-control, resilience and the fight to become a better version of yourself. It is a statement about the battles people fight behind closed doors and the strength it takes to overcome them.',
    'product.comingKicker':'ON ITS WAY', 'product.showImage':'Show image', 'modal.websiteCredit':'WEBSITE CREDIT',
    'checkout.phoneCountry':'Flag + calling code',
    'product.size.tableSize':'Size', 'product.size.tableFit':'Fit',
    'product.findFit':'FIND YOUR FIT', 'product.fromCollection':'FROM THE COLLECTION',
    'checkout.countryGhana':'Ghana delivery details',
    'checkout.countryNl':'Delivery details for the Netherlands',
    'checkout.countryUs':'United States delivery details',
    'checkout.countryOther':'International delivery details',
    'checkout.ghanaGps':'GhanaPost GPS code (optional)',
    'checkout.phonePlaceholder':'Enter phone number',
    'checkout.emailPlaceholder':'you@example.com',
    'checkout.streetPlaceholder':'Street and building number',
    'checkout.addressLine2Placeholder':'Apartment, unit, floor or landmark (optional)',
    'checkout.housePlaceholder':'House number',
    'checkout.postcodePlaceholder':'Postcode',
    'checkout.cityPlaceholder':'City or town',
    'checkout.zipPlaceholder':'ZIP code',
    'checkout.regionPlaceholder':'Region, state or province',
    'checkout.internationalAddress':'Street address',
    'checkout.internationalAddress2':'Apartment, unit, floor or address extra (optional)',
    'checkout.phoneCountryAria':'Choose phone country and calling code',
    'checkout.deliveryCountryAria':'Choose delivery country',
    'filter.close':'Close filters',
    'filter.colourWhite':'White', 'filter.colourBlack':'Black', 'filter.colourCream':'Cream',
    'checkout.deliveryTitleFor':'Delivery to {country}',
    'checkout.deliveryNoteGhana':'Enter your Ghana street address, city, one of the 16 regions and (optionally) your GhanaPost GPS code.',
    'checkout.deliveryNoteNl':'Enter your Dutch street name, house number, postcode, city and province.',
    'checkout.deliveryNoteUs':'Enter your street address, city, state and ZIP code.',
    'checkout.deliveryNoteOther':'Enter your street address, city or locality, region or province (if applicable) and postal code (if used in your country).',
    'checkout.searchCountries':'Search countries...',
    'currency.ghanaPrice':'GHANA PRICE', 'currency.euroPrice':'EURO PRICE'
  });
  Object.assign(translations.nl, {
    'title.home':'BORNTOFLEX | Kleding met een eigen visie',
    'title.shop':'Kleding | BORNTOFLEX',
    'title.product':'Product | BORNTOFLEX',
    'title.checkout':'Afrekenen | BORNTOFLEX',
    'home.hero.title':'Geboren om\nanders te zijn.',
    'home.mindset':'De BORNTOFLEX-mindset',
    'common.home':'Home', 'common.close':'Sluiten', 'common.search':'Zoeken', 'common.menu':'Navigatie openen', 'common.mainNav':'Hoofdnavigatie',
    'common.previous':'Vorige afbeelding', 'common.next':'Volgende afbeelding',
    'currency.ghanaPrice':'PRIJS IN GHANA', 'currency.euroPrice':'PRIJS IN EURO',
    'currency.note':'Twee lokale prijsindicaties, duidelijk naast elkaar weergegeven.',
    'shop.collection':'De collectie', 'shop.inCollection':'in de collectie',
    'shop.product.shirt':'Signature-shirt', 'shop.product.sweatshirt':'Statement-sweatshirt',
    'shop.home':'HOME', 'shop.search':'Zoeken',
    'product.shirtTitle':'Signature-shirt', 'product.sweatshirtTitle':'Statement-sweatshirt',
    'product.desc.shirt':'Een dagelijkse essential met een eigen visie.',
    'product.desc.sweatshirt':'Een ontwerp over de kracht om door te blijven gaan.',
    'product.body.shirt':'Het BORNTOFLEX Signature-shirt draagt de geest van het merk uit: individualiteit, zelfvertrouwen en de moed om je eigen weg te kiezen. Een grafisch statement voor elke dag.',
    'product.details.shirt':'BORNTOFLEX Signature-shirt. Verkrijgbaar in zwart en wit.',
    'product.delivery.body':'De bezorgkosten en verwachte levertijden worden bij het afrekenen bevestigd. Neem contact op met BORNTOFLEX voor hulp.',
    'product.care.body':'Was binnenstebuiten met soortgelijke kleuren. Strijk niet rechtstreeks over de bedrukking.',
    'product.weights.title':'De gewichten',
    'product.weights.body':'Ze staan voor hard werken, druk, opoffering en de last van verantwoordelijkheid. Kracht ontstaat door weerstand.',
    'product.fist.title':'De verbonden vuist',
    'product.fist.body':'Deze staat voor voorbereiding, vastberadenheid, moed en de wil om ondanks de pijn door te blijven vechten.',
    'product.climb.title':'De klim',
    'product.climb.body':'De man die de trap oploopt staat voor vooruitgang, persoonlijke groei en de weg naar een betere toekomst. Elke stap telt, ook als niemand kijkt.',
    'product.words.title':'De woorden',
    'product.words.body':'“Discipline boven alles” herinnert eraan dat motivatie komt en gaat, terwijl discipline je vooruit laat gaan. “Ik ben meer dan mijn verslaving” benadrukt dat fouten uit het verleden en persoonlijke strijd niet je hele identiteit bepalen.',
    'product.breaking.title':'Vrijheid vinden',
    'product.breaking.body':'De gebroken kettingen staan voor vrijheid van beperkingen, schadelijke gewoonten en fouten uit het verleden. “Verlangen naar angst / ontsnapping” verwijst naar moeilijke realiteiten die je onder ogen moet zien in plaats van ervoor weg te lopen.',
    'product.story.closing':'De boodschap is eenvoudig: je worstelingen maken deel uit van je verhaal, maar bepalen niet wie je bent. Je bent groter dan je pijn, sterker dan je omstandigheden en in staat om je dromen waar te maken.',
    'product.story.intro':'Deze BORNTOFLEX-sweatshirt staat voor strijd, discipline, zelfbeheersing, veerkracht en de inzet om een betere versie van jezelf te worden. Het is een statement over de gevechten die mensen achter gesloten deuren voeren en de kracht die nodig is om ze te overwinnen.',
    'product.comingKicker':'BINNENKORT', 'product.showImage':'Afbeelding tonen', 'modal.websiteCredit':'WEBSITECREDIT',
    'checkout.phoneCountry':'Vlag + landnummer',
    'product.size.tableSize':'Maat', 'product.size.tableFit':'Pasvorm',
    'product.findFit':'VIND JOUW MAAT', 'product.fromCollection':'UIT DE COLLECTIE',
    'checkout.countryGhana':'Bezorggegevens voor Ghana',
    'checkout.countryNl':'Bezorggegevens voor Nederland',
    'checkout.countryUs':'Bezorggegevens voor de Verenigde Staten',
    'checkout.countryOther':'Internationale bezorggegevens',
    'checkout.ghanaGps':'GhanaPost GPS-code (optioneel)',
    'checkout.phonePlaceholder':'Vul je telefoonnummer in',
    'checkout.emailPlaceholder':'jij@voorbeeld.nl',
    'checkout.streetPlaceholder':'Straat en huisnummer',
    'checkout.addressLine2Placeholder':'Appartement, unit, verdieping of herkenningspunt (optioneel)',
    'checkout.housePlaceholder':'Huisnummer',
    'checkout.postcodePlaceholder':'Postcode',
    'checkout.cityPlaceholder':'Plaats of stad',
    'checkout.zipPlaceholder':'Postcode',
    'checkout.regionPlaceholder':'Regio, staat of provincie',
    'checkout.internationalAddress':'Straat en huisnummer',
    'checkout.internationalAddress2':'Appartement, unit, verdieping of toevoeging (optioneel)',
    'checkout.phoneCountryAria':'Kies het land en de landcode voor je telefoonnummer',
    'checkout.deliveryCountryAria':'Kies het bezorgland',
    'filter.close':'Filters sluiten',
    'filter.colourWhite':'Wit', 'filter.colourBlack':'Zwart', 'filter.colourCream':'Crème',
    'checkout.deliveryTitleFor':'Bezorging naar {country}',
    'checkout.deliveryNoteGhana':'Vul je straatadres, plaats, een van de 16 regio’s en eventueel je GhanaPost GPS-code in.',
    'checkout.deliveryNoteNl':'Vul je straatnaam, huisnummer, postcode, plaats en provincie in.',
    'checkout.deliveryNoteUs':'Vul je straatadres, plaats, staat en ZIP-code in.',
    'checkout.deliveryNoteOther':'Vul je straatadres, plaats of gemeente, regio of provincie (indien van toepassing) en postcode (indien gebruikt) in.',
    'checkout.searchCountries':'Zoek landen...',
    'currency.ghanaPrice':'PRIJS IN GHANA', 'currency.euroPrice':'PRIJS IN EURO'
  });

  const readLanguage = () => {
    try { return localStorage.getItem('btf-language') === 'nl' ? 'nl' : 'en'; }
    catch (_) { return 'en'; }
  };
  let language = readLanguage();
  const t = (key) => (translations[language] && translations[language][key]) || translations.en[key] || key;
  const apply = () => {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const value = t(element.dataset.i18n);
      if (value !== undefined) {
        element.textContent = value;
        element.style.whiteSpace = value.includes('\n') ? 'pre-line' : '';
      }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
      element.placeholder = t(element.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(element => {
      element.setAttribute('aria-label', t(element.dataset.i18nAria));
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(element => {
      element.alt = t(element.dataset.i18nAlt);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(element => {
      element.title = t(element.dataset.i18nTitle);
    });
    document.querySelectorAll('.language-select').forEach(select => { select.value = language; });
    const titleElement = document.querySelector('title[data-language-title]');
    if (titleElement) document.title = t(titleElement.dataset.languageTitle);
  };
  const setLanguage = next => {
    language = next === 'nl' ? 'nl' : 'en';
    try { localStorage.setItem('btf-language', language); } catch (_) {}
    apply();
    window.dispatchEvent(new CustomEvent('btf:languagechange', { detail: { language } }));
  };
  document.querySelectorAll('.language-select').forEach(select => select.addEventListener('change', () => setLanguage(select.value)));
  window.BTFI18n = { t, apply, setLanguage, getLanguage: () => language };
  apply();
})();
