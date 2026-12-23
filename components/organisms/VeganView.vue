<script setup lang="ts">
// Organism: Footer › Markamız › Vegan. Orijinal Vans TR düzeni:
// üstte tam genişlikte siyah-beyaz fotoğraf, altında kırmızı "VANS AYAKKABILAR VEGAN MI?" başlığı ve açıklama.
const HERO = '/images/vegan/vegan-hero.avif'
</script>

<template>
  <div class="vegan">
    <img
      class="vegan__hero"
      :src="HERO"
      alt="Bir Vans ayakkabının tabanına Off The Wall etiketi yapıştıran eller (siyah-beyaz arşiv fotoğrafı)"
    />
    <section class="vegan__content">
      <h1 class="vegan__title">VANS AYAKKABILAR VEGAN MI?</h1>
      <p class="vegan__text">
        1966 yılında Güney Kaliforniya’da kapılarını ilk kez açtığı günden beri Vans, ikonik ayakkabı tasarımları ve koton
        kanvas ve kauçuk gibi doğal materyalleri kullanmasıyla dünya çapında bilinirliğe kavuşmuştur. Yıllar içinde ürün
        yelpazemiz genişleyerek bazı ayakkabılarımızda deri de kullanılmaya başlandıkça, modellerimizin çoğu hayvan ürünleri
        kullanmaktan bilinçli olarak kaçınılarak tasarlandı. Hayvanlardan elde edilen hiçbir materyali kullanmamak oldukça
        zor bir meydan okuma olsa da tedarikçilerimiz ve bağımsız test laboratuvarlarıyla ana materyallerimizin yanı sıra
        kullandığımız yapışkanların, boyaların ve kür kimyasallarının da hayvanlardan elde edilen hiçbir şey içermemesini
        sağlamanın yolları üzerinde çalışıyoruz. Belirli ürünlerin hiçbir şekilde hayvansal ürün içermediğini
        belgelendirebildiğimiz zaman, sizin de kolayca görebilmeniz için bunu ürün açıklamasına ekleyeceğiz.
      </p>
    </section>
  </div>
</template>

<style scoped>
.vegan {
  color: var(--c-ink);
  background: var(--c-bg);
}

.vegan__hero {
  display: block;
  width: 100%;
  height: auto;
  max-height: 532px;
  object-fit: cover;
}

.vegan__content {
  padding: 40px 24px 40px;
}

.vegan__title {
  margin: 0 0 19.2px;
  color: #a51c15;
  font-family: 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif;
  font-size: clamp(30.7px, 4.2vw, 58.9px);
  font-weight: 700;
  line-height: 1.05;
}

.vegan__text {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.65;
}

@media (max-width: 700px) {
  .vegan__content {
    padding: 24px 12.8px;
  }

  .vegan__text {
    font-size: 12.8px;
  }
}

[data-theme='dark'] .vegan__title {
  color: var(--c-sale);
}
</style>
