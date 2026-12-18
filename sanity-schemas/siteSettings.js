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
  ],
  preview: {
    prepare() {
      return { title: "Configurações do site", subtitle: "Rádio SoundCloud" };
    },
  },
};