// Festas (Vida Noturna → Festas) com ingressos gratuitos.
// Cortesias/VIP e a lista de convidados ficam no painel /portaria do site.

export default {
  name: "party",
  title: "Festa",
  type: "document",
  fields: [
    { name: "title", title: "Nome da festa", type: "string", validation: (Rule) => Rule.required() },
    {
      name: "slug",
      title: "Endereço da página (slug)",
      type: "slug",
      options: { source: "title", maxLength: 80 },
      validation: (Rule) => Rule.required(),
    },
    { name: "date", title: "Data e hora", type: "datetime", validation: (Rule) => Rule.required() },
    { name: "venue", title: "Local", type: "string" },
    { name: "address", title: "Endereço", type: "string" },
    { name: "city", title: "Cidade", type: "string" },
    { name: "mainImage", title: "Arte / flyer", type: "image", options: { hotspot: true } },
    { name: "description", title: "Descrição", type: "text", rows: 5 },
    { name: "dressCode", title: "Dress code", type: "string" },
    {
      name: "capacity",
      title: "Limite de ingressos gratuitos",
      type: "number",
      description: "Ao atingir o limite, a festa aparece como esgotada. Cortesias e VIP não contam.",
      validation: (Rule) => Rule.required().min(1).integer(),
    },
    {
      name: "ticketsOpen",
      title: "Ingressos abertos",
      type: "boolean",
      description: "Desligue para pausar a retirada de ingressos.",
      initialValue: true,
    },
  ],
  orderings: [{ title: "Data", name: "dateAsc", by: [{ field: "date", direction: "asc" }] }],
  preview: {
    select: { title: "title", date: "date", media: "mainImage", venue: "venue" },
    prepare({ title, date, media, venue }) {
      const d = date ? new Date(date).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "Sem data";
      return { title, subtitle: [d, venue].filter(Boolean).join(" · "), media };
    },
  },
};
