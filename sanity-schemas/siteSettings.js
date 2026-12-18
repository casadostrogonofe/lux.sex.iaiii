export default {
  name: "siteSettings",
  title: "Configurações do site",
  type: "document",
  fields: [
    {
      name: "soundcloudUrl",
      title: "URL da rádio SoundCloud",
      type: "url",
      description: "Cole a URL HTTPS pública da faixa, playlist ou perfil usado na rádio.",
      validation: (Rule) =>
        Rule.uri({ scheme: ["https"], allowRelative: false }).custom((value) => {
          if (!value) return true;
          try {
            const host = new URL(value).hostname.toLowerCase();
            return host === "soundcloud.com" ||
              host.endsWith(".soundcloud.com") ||
              host === "on.soundcloud.com"
              ? true
              : "Use uma URL oficial do SoundCloud.";
          } catch {
            return "URL inválida.";
          }
        }),
    },
    {
      name: "activeTheme",
      title: "Tema sazonal da página",
      type: "string",
      description:
        "Escolha o tema de enfeites exibido no site (estilo doodle do Google). Selecione 'Nenhum' para a página padrão.",
      options: {
        list: [
          { title: "Nenhum (padrão)", value: "none" },
          { title: "Natal", value: "natal" },
          { title: "Ano Novo", value: "anoNovo" },
          { title: "Carnaval", value: "carnaval" },
          { title: "Independência", value: "independencia" },
          { title: "Dia das Crianças", value: "diaDasCriancas" },
          { title: "Dia das Mães", value: "diaDasMaes" },
          { title: "Dia dos Pais", value: "diaDosPais" },
          { title: "Páscoa", value: "pascoa" },
          { title: "Orgulho LGBTQIAPN+", value: "orgulhoLGBT" },
        ],
        layout: "dropdown",
      },
      initialValue: "none",
    },
    {
      name: "heroBackgroundType",
      title: "Fundo do destaque (área da neve)",
      type: "string",
      description: "Mantenha o fundo atual ou troque por imagem (PNG/JPG) ou vídeo.",
      options: {
        list: [
          { title: "Manter fundo atual", value: "default" },
          { title: "Imagem (PNG ou JPG)", value: "image" },
          { title: "Vídeo (MP4/WebM)", value: "video" },
        ],
        layout: "radio",
      },
      initialValue: "default",
    },
    {
      name: "heroBackgroundImage",
      title: "Imagem de fundo",
      type: "image",
      options: { accept: "image/png,image/jpeg", hotspot: true },
      hidden: ({ parent }) => parent?.heroBackgroundType !== "image",
    },
    {
      name: "heroBackgroundVideo",
      title: "Vídeo de fundo",
      type: "file",
      description: "Toca sem som e em loop. Prefira arquivos leves (até ~15 MB).",
      options: { accept: "video/mp4,video/webm" },
      hidden: ({ parent }) => parent?.heroBackgroundType !== "video",
    },
    {
      name: "heroOverlayMode",
      title: "Camada sobre o fundo",
      type: "string",
      options: {
        list: [
          { title: "Escurecer", value: "darken" },
          { title: "Clarear", value: "lighten" },
        ],
        layout: "radio",
      },
      initialValue: "darken",
      hidden: ({ parent }) => !parent?.heroBackgroundType || parent.heroBackgroundType === "default",
    },
    {
      name: "heroOverlayIntensity",
      title: "Intensidade da camada (0 a 80%)",
      type: "number",
      initialValue: 30,
      validation: (Rule) => Rule.min(0).max(80),
      hidden: ({ parent }) => !parent?.heroBackgroundType || parent.heroBackgroundType === "default",
    },
    {
      name: "heroTextTone",
      title: "Cor da fonte do destaque",
      type: "string",
      description: "Use 'Escura' quando o fundo for claro.",
      options: {
        list: [
          { title: "Clara (para fundo escuro)", value: "light" },
          { title: "Escura (para fundo claro)", value: "dark" },
        ],
        layout: "radio",
      },
      initialValue: "light",
    },
    {
      name: "heroTextColor",
      title: "Cor personalizada da fonte (opcional)",
      type: "string",
      description: "Código HEX, ex: #1A1A1A. Se preenchido, tem prioridade sobre a opção acima.",
      validation: (Rule) =>
        Rule.regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, { name: "cor HEX" }),
    },
  ],
  preview: {
    prepare() {
      return { title: "Configurações do site", subtitle: "Rádio SoundCloud" };
    },
  },
};