const THEME_OPTIONS = [
  { title: "Natal", value: "natal" },
  { title: "Ano Novo", value: "anoNovo" },
  { title: "Carnaval", value: "carnaval" },
  { title: "Independência", value: "independencia" },
  { title: "Dia das Crianças", value: "diaDasCriancas" },
  { title: "Dia das Mães", value: "diaDasMaes" },
  { title: "Dia dos Pais", value: "diaDosPais" },
  { title: "Páscoa", value: "pascoa" },
  { title: "Orgulho LGBTQIAPN+", value: "orgulhoLGBT" },
];

const hasMedia = (parent, typeKey) => parent?.[typeKey] && parent[typeKey] !== "default";

// Background + readability fields shared by the general hero and each seasonal theme.
const backgroundFields = (n, typeKey) => [
  {
    name: typeKey,
    title: "Tipo de fundo",
    type: "string",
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
    name: n.image,
    title: "Imagem — computador",
    type: "image",
    description: "Recomendado 2400×900 px, JPG até ~600 KB.",
    options: { accept: "image/png,image/jpeg", hotspot: true },
    hidden: ({ parent }) => parent?.[typeKey] !== "image",
  },
  {
    name: n.video,
    title: "Vídeo — computador",
    type: "file",
    description: "Toca sem som e em loop. Prefira até ~15 MB.",
    options: { accept: "video/mp4,video/webm" },
    hidden: ({ parent }) => parent?.[typeKey] !== "video",
  },
  {
    name: n.mobileImage,
    title: "Imagem — celular (opcional)",
    type: "image",
    description: "Vertical, recomendado 1080×1350 px e mais leve. Sem arquivo, usa o do computador.",
    options: { accept: "image/png,image/jpeg", hotspot: true },
    hidden: ({ parent }) => !hasMedia(parent, typeKey),
  },
  {
    name: n.mobileVideo,
    title: "Vídeo — celular (opcional)",
    type: "file",
    description: "Vertical e leve (até ~6 MB). Tem prioridade sobre a imagem de celular se o fundo for vídeo.",
    options: { accept: "video/mp4,video/webm" },
    hidden: ({ parent }) => !hasMedia(parent, typeKey),
  },
  {
    name: n.overlayMode,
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
    hidden: ({ parent }) => !hasMedia(parent, typeKey),
  },
  {
    name: n.overlayIntensity,
    title: "Intensidade da camada (0 a 80%)",
    type: "number",
    initialValue: 30,
    validation: (Rule) => Rule.min(0).max(80),
    hidden: ({ parent }) => !hasMedia(parent, typeKey),
  },
  {
    name: n.textTone,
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
    name: n.textColor,
    title: "Cor personalizada da fonte (opcional)",
    type: "string",
    description: "Código HEX, ex: #1A1A1A. Se preenchido, tem prioridade sobre a opção acima.",
    validation: (Rule) => Rule.regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, { name: "cor HEX" }),
  },
];

const GENERAL = {
  image: "heroBackgroundImage",
  video: "heroBackgroundVideo",
  mobileImage: "heroBackgroundImageMobile",
  mobileVideo: "heroBackgroundVideoMobile",
  overlayMode: "heroOverlayMode",
  overlayIntensity: "heroOverlayIntensity",
  textTone: "heroTextTone",
  textColor: "heroTextColor",
};

const THEME = {
  image: "image",
  video: "video",
  mobileImage: "mobileImage",
  mobileVideo: "mobileVideo",
  overlayMode: "overlayMode",
  overlayIntensity: "overlayIntensity",
  textTone: "textTone",
  textColor: "textColor",
};

export default {
  name: "siteSettings",
  title: "Configurações do site",
  type: "document",
  groups: [
    { name: "geral", title: "Geral", default: true },
    { name: "fundo", title: "Fundo do destaque" },
    { name: "temas", title: "Fundos por tema" },
  ],
  fields: [
    {
      name: "soundcloudUrl",
      title: "URL da rádio SoundCloud",
      type: "url",
      group: "geral",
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
      group: "geral",
      description:
        "Escolha o tema de enfeites exibido no site (estilo doodle do Google). Se o tema tiver arte em 'Fundos por tema', ela entra automaticamente.",
      options: {
        list: [{ title: "Nenhum (padrão)", value: "none" }, ...THEME_OPTIONS],
        layout: "dropdown",
      },
      initialValue: "none",
    },
    ...backgroundFields(GENERAL, "heroBackgroundType").map((f) => ({
      ...f,
      group: "fundo",
      title: f.name === "heroBackgroundType" ? "Fundo do destaque (área da neve)" : f.title,
    })),
    {
      name: "themeBackgrounds",
      title: "Fundos por tema",
      type: "array",
      group: "temas",
      description:
        "Cadastre uma arte para cada tema. Quando o tema ativo tiver arte, ela substitui o fundo geral; os enfeites (neve, confetes…) continuam por cima.",
      of: [
        {
          type: "object",
          name: "themeBackground",
          title: "Fundo de tema",
          fields: [
            {
              name: "theme",
              title: "Tema",
              type: "string",
              options: { list: THEME_OPTIONS, layout: "dropdown" },
              validation: (Rule) => Rule.required(),
            },
            ...backgroundFields(THEME, "backgroundType"),
          ],
          preview: {
            select: { theme: "theme", type: "backgroundType", media: "image" },
            prepare({ theme, type, media }) {
              const t = THEME_OPTIONS.find((o) => o.value === theme);
              const kind = { image: "Imagem", video: "Vídeo" }[type] || "Sem arquivo";
              return { title: t?.title || "Tema não definido", subtitle: kind, media };
            },
          },
        },
      ],
      validation: (Rule) =>
        Rule.custom((list) => {
          const themes = (list || []).map((i) => i.theme).filter(Boolean);
          return new Set(themes).size === themes.length
            ? true
            : "Cada tema pode ter apenas um fundo.";
        }),
    },
  ],
  preview: {
    prepare() {
      return { title: "Configurações do site", subtitle: "Rádio, tema e fundos" };
    },
  },
};
