export interface MovementDialogProps {
  restaurantId: string;
  sessionId: string;
  type: 'in' | 'out';
  onClose: () => void;
}
