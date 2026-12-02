# Tincture: pulsuz səs və inkişaf istiqaməti

Araşdırma tarixi: 2 dekabr 2026. Bu sənəd təklifdir; funksiyalar hələ əlavə edilməyib. API limitləri və şərtlər dəyişə bilər.

## Layihəyə uyğun istiqamət

Tincture artıq sadə timer deyil: doqquz tema, hərəkətli motivlər, tema qurucusu, GitHub üzərindən icma qalereyası, tapşırıqlar və sessiya tarixçəsi var. `src/app/ambience` vizual atmosferdir; `src/app/sound.ts` yalnız sessiya sonu tonu yaradır. Yeni istiqamət “öz kiçik fokus məkanını qurmaq” ola bilər. Bunun üçün sosial şəbəkə, AI servisi və ya yeni backend lazım deyil.

## Spotify məsələsinin dəqiq cavabı

Spotify-da mahnı axtarışı **var**: Web API-nin Search endpoint-i musiqi kataloqunda axtarır. Lakin axtarış nəticəsi audio fayl və ya pulsuz tam dinləmə hüququ deyil. [Search](https://developer.spotify.com/documentation/web-api/reference/search).

Mini pəncərəni Spotify Embed ilə yerləşdirmək mümkündür. Link yapışdırmaq kifayətdir; ayrıca öz axtarış interfeysin isə Web API inteqrasiyası tələb edir. Embed-in dinləmə təcrübəsini Spotify istifadəçinin vəziyyətinə uyğun idarə edir, buna görə hamıya pulsuz tam mahnı vəd etmək olmaz. [Embed yaratmaq](https://developer.spotify.com/documentation/embeds/tutorials/creating-an-embed).

Tam idarə olunan brauzer pleyeri üçün Web Playback SDK Premium tələb edir. Yeni Development Mode tətbiqlərində sahibin də Premium hesabı olmalıdır və 5 autentifikasiya olunmuş istifadəçi limiti var. Bu səbəbdən Spotify istifadəçinin “hamısı pulsuz” tələbinə əsas həll deyil. [SDK](https://developer.spotify.com/documentation/web-playback-sdk/tutorials/getting-started), [kvota rejimləri](https://developer.spotify.com/documentation/web-api/concepts/quota-modes).

## Pulsuz alternativlər

| Variant | Axtarış və dinləmə | Pulsuzluğun sərhədi | Tincture üçün qərar |
|---|---|---|---|
| Audius | Kataloq axtarışı və stream edilə bilən treklər | Free plan: 10 sorğu/saniyə, 500 000 sorğu/ay; bütün treklər sərbəst əlçatan deyil | Tətbiqdaxili musiqi axtarışı üçün ilk namizəd; Spotify kataloqunun əvəzi kimi təqdim etməmək |
| YouTube | Data API axtarışı + görünən rəsmi embed | Cari sənəddə gündə 100 search çağırışı; reklam, region və embed məhdudiyyətləri mümkündür | Tanınmış mahnılar üçün əlavə seçim; görünməyən fon radiosu kimi uyğun deyil |
| Jamendo | Müstəqil musiqi kataloqunda axtarış və audio | Qeyri-kommersiya API istifadəsi pulsuz; 35 000 sorğu/ay | İkinci seçim; gələcək monetizasiya üçün şərtləri yenidən yoxlamaq |
| İstifadəçinin öz faylları | Lokal MP3/OGG və növbə | API, abunə və uzaq servis yoxdur | Ən etibarlı əlavə; fayllar serverə yüklənməsin |

Audius mənbələri: [API](https://docs.audius.co/api/), [Free plan limitləri](https://docs.audius.co/sdk/). Yalnız stream üçün icazəli və ödəniş tələb etməyən trekləri göstərmək lazımdır; API əlçatanlığı musiqini yenidən yaymaq üçün ümumi lisenziya deyil. [Audius şərtləri](https://audius.co/documents/TermsOfUse.pdf).

YouTube mənbələri: [axtarış kvotası](https://developers.google.com/youtube/data/reference/rest/v3/search/list), [IFrame API](https://developers.google.com/youtube/iframe_api_reference). Pleyer ən az 200×200 px olmalıdır. Videodan səsi ayırmaq və fon pleyeri yaratmaq developer qaydalarına uyğun deyil. Buna görə gizli iframe və audio çıxaran proxy təklif edilmir. [Developer qaydaları](https://developers.google.com/youtube/terms/developer-policies).

Jamendo mənbələri: [API və limit](https://developer.jamendo.com/v3.0), [istifadə şərtləri](https://devportal.jamendo.com/api_terms_of_use). Pulsuz istifadəçi interfeysi avtomatik olaraq qeyri-kommersiya istifadəsi demək deyil.

Heç biri “bütün məşhur mahnılar + limitsiz axtarış + reklamsız + fon rejimi + həmişə pulsuz” paketini təmin etmir. Praktik seçim: şəxsi fayllar və təbiət səsləri möhkəm baza, Audius isə seçimlə açılan onlayn musiqi bölməsi.

## Quş, od, yağış səslərini haradan götürmək

**Birinci seçim: Freesound-dan CC0 faylları seçib layihənin özündə saxlamaq.** Axtarışda birds, fireplace, rain, wind sözləri və CC0 filtrindən istifadə etmək olar. Saytda CC BY və CC BY-NC də var; hər faylın lisenziyası ayrıca yoxlanmalıdır. CC BY müəllif qeydini tələb edir, NC isə kommersiya məhdudiyyətidir. [Freesound FAQ](https://freesound.org/help/faq/), [Creative Commons təkrar istifadə izahı](https://creativecommons.org/reusing-cc-licensed-content/).

**İkinci seçim: Wikimedia Commons.** Fayl səhifəsində müəllif və lisenziyanı yoxlamaq, tələb olunan attribution-u saxlamaq lazımdır. Bütün fayllar CC0 deyil. [Commons təkrar istifadə qaydası](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia).

Tövsiyə edilən başlanğıc paket: yağış, quş, od, külək, dəniz, yumşaq səs-küy. İlk beşi üçün diqqətlə seçilmiş, səviyyəsi bərabərləşdirilmiş loop-lar; səs-küy üçün mövcud Web Audio yanaşması. Hər fayl üçün mənbə URL-i, müəllif, lisenziya və edilən dəyişikliklər `docs/audio-credits.md`-də saxlanmalıdır. Konkret audio faylları bu araşdırmada seçilməyib və endirilməyib.

API ilə hər dəfə səs axtarmaqdansa seçilmiş faylları özündən təqdim etmək daha sadədir: açar, kvota və üçüncü tərəf əlçatanlığına bağlılıq yoxdur. Səs faylları ilk səhifə yüklənməsini ağırlaşdırmamaq üçün seçimdən sonra yüklənsin. Hostinq trafik limiti yenə mövcuddur; “API xərci yoxdur” limitsiz pulsuz hostinq demək deyil.

## Şirin, amma real ideyalar

1. **Səs rəfi.** Timerin altında kiçik açılan rəf: quş, od, yağış; ən çox üç səsi qarışdırmaq və hər birinin səsini ayrıca azaltmaq. Ayrı böyük dashboard lazım deyil.
2. **Məkan reseptləri.** “Yağışlı pəncərə”: Neon Rain + yağış 35%; “İsti guşə”: Ember + od 25%; “Səhər bağı”: Sakura + quş 15%. Tema dəyişəndə səs özbaşına başlamasın; bir kliklə istifadəçi seçsin.
3. **Sessiyanın izi.** Tamamlanmış fokus sessiyasından sonra temaya uyğun kiçik iz: Sakura-da bir ləçək, Herbarium-da yarpaq, Midnight-da ulduz. Gündəlik cərimə və məcburi streak olmasın. Mövcud sessiya tarixçəsindən hesablansın.
4. **Balaca niyyət kağızı.** Start yanında “Bu 25 dəqiqədə…” bir cümlə; sessiya sonunda həmin cümləyə qayıt. Mövcud tapşırıq adı ilə işləyə bilər, ayrıca mürəkkəb tapşırıq sistemi lazım deyil.
5. **Fasiləyə yumşaq keçid.** Lokal səslər 2–3 saniyədə azalır, motiv sakitləşir, bir cümlə görünür: “Bir az uzağa bax.” Bu keçid musiqini vizualla sinxronlaşdıran Spotify funksiyası kimi qurulmasın.
6. **Mənim guşələrim.** Tema + səs qarışığı + sessiya müddətini adlandırıb lokal saxlamaq: “Axşam oxusu”, “Səhər yazısı”. İcma resepti sonrakı mərhələ ola bilər; paylaşım yalnız sabit tema/səs identifikatorları və rəqəmlərdən ibarət olsun.

## İcra ardıcıllığı və arxitektura

İlk mərhələ: 4–6 lokal səs, ayrıca səs idarəsi, 3 hazır məkan resepti, yumşaq fade və mute. Sonra şəxsi musiqi faylları. Musiqi axtarışı həqiqətən istənirsə, kiçik Audius sınağı ilə kataloq keyfiyyəti, real CORS/stream davranışı və limitlər yoxlansın. YouTube yalnız görünən əlavə pəncərə seçimi kimi nəzərdən keçirilsin.

Temalar yenə data qalmalıdır. Tema JSON-a audio URL, iframe, HTML və ya sərbəst CSS əlavə edilməsin. Lokal səs kataloqu tətbiqə məxsus sabit ID-lərlə idarə olunsun. Yeni provider-lər ayrı tətbiq modulunda və konkret origin allowlist-i ilə qoşulsun. Hazırkı CSP `frame-src 'none'` olduğu üçün embed-lər işləməyəcək; həm `index.html`, həm `vercel.json` dəyişiklik tələb edəcək. Xarici şəbəkə əlaqəsi yalnız istifadəçi musiqi bölməsini açanda başlasın.

Audio ilk açılışda səssiz olsun; istifadəçi jestindən sonra başlasın. Timer düzgün işləmək üçün səsin yüklənməsini gözləməsin. Reload-dan sonra səs səviyyəsi saxlanıla bilər, amma avtomatik playback vəd edilməsin. Mobil brauzer davranışı ayrıca sınaqdan keçirilsin.
