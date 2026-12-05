import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar, TouchableOpacity, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import CalendarScreen from './src/screens/CalendarScreen';
import WeeklyPlanScreen from './src/screens/WeeklyPlanScreen';
import StudentListScreen from './src/screens/StudentListScreen';
import StudentDetailScreen from './src/screens/StudentDetailScreen';
import ClassRecordScreen from './src/screens/ClassRecordScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import HomeScreen from './src/screens/HomeScreen';
import HelpScreen from './src/screens/HelpScreen';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * 하단 5대 메인 탭 네비게이터 (홈, 주간시간표, 달력일지, 학생, 설정)
 * @param {object} props - 컴포넌트 속성
 * @param {object} props.navigation - React Navigation 네비게이션 객체
 * @returns {React.JSX.Element} 메인 하단 탭 네비게이터 요소
 */
function MainTabs({ navigation }) {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // eslint-disable-next-line react/no-unstable-nested-components
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'WeeklyPlan') {
            iconName = focused ? 'calendar-clock' : 'calendar-clock-outline';
          } else if (route.name === 'Calendar') {
            iconName = focused ? 'calendar-month' : 'calendar-month-outline';
          } else if (route.name === 'StudentList') {
            iconName = focused ? 'account-group' : 'account-group-outline';
          } else if (route.name === 'Settings') {
            iconName = focused ? 'cog' : 'cog-outline';
          }

          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary || '#007AFF',
        tabBarInactiveTintColor: theme.colors.textSecondary || '#64748B',
        tabBarHideOnKeyboard: true,
        headerStyle: {
          backgroundColor: theme.colors.surface || '#FFFFFF',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.outline || '#E0E0E0',
        },
        headerTintColor: theme.colors.textPrimary || '#333333',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
        // eslint-disable-next-line react/no-unstable-nested-components
        headerRight: () => (
          <TouchableOpacity
            style={styles.headerRightBtn}
            onPress={() => navigation.navigate('Help')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="도움말 및 앱 정보"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="help-circle-outline"
              size={24}
              color={theme.colors.primary || '#4a7c92'}
            />
          </TouchableOpacity>
        ),
        tabBarStyle: {
          backgroundColor: theme.colors.surface || '#FFFFFF',
          borderTopColor: theme.colors.outline || '#E0E0E0',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: '홈' }} />
      <Tab.Screen name="WeeklyPlan" component={WeeklyPlanScreen} options={{ title: '주간시간표' }} />
      <Tab.Screen name="Calendar" component={CalendarScreen} options={{ title: '달력일지' }} />
      <Tab.Screen name="StudentList" component={StudentListScreen} options={{ title: '학생' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: '설정' }} />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { theme } = useTheme();

  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.surfaceVariant || '#f5f5f5'} />
      <Stack.Navigator
        initialRouteName="MainTabs"
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.surface || '#FFFFFF',
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.outline || '#E0E0E0',
          },
          headerTintColor: theme.colors.textPrimary || '#333333',
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 18,
          },
          cardStyle: { backgroundColor: theme.colors.surfaceVariant || '#f9f9f9' },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="StudentDetail"
          component={StudentDetailScreen}
          options={{ title: '학생 정보' }}
        />
        <Stack.Screen
          name="ClassRecord"
          component={ClassRecordScreen}
          options={{ title: '수업 일지 기록' }}
        />
        <Stack.Screen
          name="Help"
          component={HelpScreen}
          options={{ title: '도움말 및 앱 정보' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <ThemeProvider>
        <AppNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  headerRightBtn: {
    marginRight: 16,
    padding: 4,
  },
});
