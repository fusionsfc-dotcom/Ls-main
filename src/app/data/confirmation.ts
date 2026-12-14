// Keep unpublished fields empty until the owner confirms each item.
export const TODO_CONFIRM = {
  diagnosis: { deliverables: '', replyChannel: '', turnaround: '' },
  business: { name: '', representative: '', registration: '', address: '', email: '' },
  notifications: { channel: '' }, // Receiver addresses belong only in server environment variables.
  products: { platform: '', app: '', care: '', website: '', office: '', hospitals: '' },
  projectResults: '',
};
