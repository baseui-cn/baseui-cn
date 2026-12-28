/**
 * Paid blocks shown on /pro. Their source is in a private repository and must
 * never be added here: this file only holds what the page says about them.
 */

/** The Pro product page on the White Leaf store. The page has no Buy button until this is set. */
export const proStoreUrl: string | null = null

export interface ProLicense {
  name: string
  /** One-time price in US dollars, before tax. Keep it equal to the store's price. */
  price: number
  covers: string
}

export const proLicenses: ProLicense[] = [
  {
    name: "Individual",
    price: 99,
    covers: "Your own sites and apps, including products your users pay for.",
  },
  {
    name: "Builder",
    price: 199,
    covers: "Everything in Individual, plus sites and apps you deliver to customers.",
  },
]

/** Where the built demos are hosted. Set the variable to try demos from your own machine. */
export const proDemosUrl =
  process.env.NEXT_PUBLIC_PRO_DEMOS_URL ?? "https://baseui-cn-pro-demos.vercel.app"

export interface ProBlock {
  name: string
  label: string
  tagline: string
  /** Describes the pictures in public/pro. */
  alt: string
  features: string[]
  audience: string[]
  limits: string[]
  usage: string
  /** Height of the demo at full width, in pixels. */
  demoHeight: number
  /** Height of the phone picture, which is 956 pixels wide. */
  phoneHeight: number
}

export const proBlocks: ProBlock[] = [
  {
    name: "packaging-studio",
    label: "Packaging Studio",
    tagline:
      "Customers design a printed box, fold it up and see what a run costs. You get the order with a print file attached.",
    alt: "Packaging Studio with a blue printed mailer box in 3D, beside controls for its style, size, board, finish, foil and quantity",
    features: [
      "Mailer, carton and shipper boxes that fold from a flat sheet",
      "Text or a logo on each face, dragged into place on the box",
      "Board, matte or gloss, foil, colors and patterns",
      "Prices from your own function as the design changes",
      "An SVG at real size with artwork, foil, cut and crease layers",
    ],
    audience: [
      "Packaging printers that sell online",
      "Web-to-print shops",
      "Agencies building stores for either",
    ],
    limits: [
      "The print file is RGB and hasn't been checked by a printer yet",
      "The built-in price is a placeholder for your own rates",
      "Not tested in Firefox or on a real phone yet",
    ],
    usage: `<PackagingStudio
  defaultValue={createPackagingDesign({ text: "Oriole" })}
  getQuote={(design, quantity) => priceFor(design, quantity)}
  onOrder={(order) => addToCart(order)}
/>`,
    demoHeight: 750,
    phoneHeight: 832,
  },
  {
    name: "residence-finder",
    label: "Residence Finder",
    tagline:
      "Buyers search the homes in a new building, see how much sun each one gets and look out of its windows before they ask about it.",
    alt: "Residence Finder with a 3D apartment building in Lisbon, beside a list of homes with their size, hours of sun and price",
    features: [
      "Filters for bedrooms, price and availability",
      "Shadows and hours of direct sun for the building's real location",
      "The view from each home, with a step to the floor above or below",
      "An enquiry form with floor plans and brochures to download",
      "Drawn from floor plan outlines, so there is no 3D model to make",
    ],
    audience: [
      "Agencies building sites for property developers",
      "New-home sales teams",
      "Build-to-rent operators",
    ],
    limits: [
      "You enter the floor plan outlines as coordinates",
      "Views show the surrounding buildings you enter, not photos",
      "Hours of sun are a guide, not a daylight survey",
      "Not tested in Safari, Firefox or on a real phone yet",
    ],
    usage: `<ResidenceFinder
  building={building}
  residences={residences}
  currency="EUR"
  onEnquire={(enquiry) => sendToYourServer(enquiry)}
/>`,
    demoHeight: 738,
    phoneHeight: 960,
  },
]
