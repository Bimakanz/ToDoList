import { View} from 'react-native';
import Text from '@/components/CustomText';


export default function FocusScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Focus Screen</Text>
    </View>
  );
}
