// The panel's orders (pure): the lists there are.

/** The lists of the panel: "Para enviar", "Enviados", the refunds still to make (owner only) and "Todos". */
export const panelViews = ['to_send', 'sent', 'refund_due', 'all'] as const

export type PanelView = (typeof panelViews)[number]
