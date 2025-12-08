import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import RouteScreen from '@/src/screens/RouteScreen';

export type RootStackParamList = {
  Route: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Route" component={RouteScreen} options={{ title: "Route" }} />
    </Stack.Navigator>
  );
};

export default RootNavigator;
