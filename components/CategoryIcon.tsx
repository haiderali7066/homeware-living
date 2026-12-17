import {
  LuArmchair as Armchair,
  LuChefHat as ChefHat,
  LuCoffee as Coffee,
  LuLamp as Lamp,
  LuPackage as Package,
  LuUtensils as Utensils,
} from 'react-icons/lu';

export function CategoryIcon({
  name,
  className = 'h-6 w-6',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'Utensils':
      return <Utensils className={className} aria-hidden="true" />;
    case 'Coffee':
      return <Coffee className={className} aria-hidden="true" />;
    case 'ChefHat':
      return <ChefHat className={className} aria-hidden="true" />;
    case 'Lamp':
      return <Lamp className={className} aria-hidden="true" />;
    case 'Armchair':
      return <Armchair className={className} aria-hidden="true" />;
    case 'Package':
    default:
      return <Package className={className} aria-hidden="true" />;
  }
}
