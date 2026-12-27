import { Badge } from "../components/badge";
import { Text } from "../components/text";

export function OwnerBadge() {
  return (
    <Badge variant="secondary" className="bg-brand-subtle">
      <Text className="text-brand-fg">Owner</Text>
    </Badge>
  );
}
