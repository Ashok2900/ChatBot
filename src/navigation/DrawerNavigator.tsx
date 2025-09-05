import React, { useEffect } from 'react';
import { createDrawerNavigator, useDrawerProgress } from '@react-navigation/drawer';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import ChatBotScreen from '../screens/StartScreen';
import ConversationList from '../screens/History/HistoryScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';
import LinearGradient from 'react-native-linear-gradient';

const Drawer = createDrawerNavigator();

function Screens({ navigation }:any) {
  const progress = useDrawerProgress();
  const [showIntro, setShowIntro] = React.useState(false);

 useEffect(() => {
  navigation.closeDrawer();
}, [navigation]);

  const animatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(progress.value, [0, 1], [1, 0.85], 'clamp');
    const translateX = interpolate(progress.value, [0, 1], [0, 80], 'clamp');
    const rotateY = interpolate(progress.value, [0, 1], [0, -12], 'clamp');
    const borderRadius = interpolate(progress.value, [0, 1], [0, 20], 'clamp');
    const opacity = interpolate(progress.value, [0, 1], [1, 0.9], 'clamp');

    return {
      transform: [
        { perspective: 1000 },
        { translateX },
        { rotateY: `${rotateY}deg` },
        { scale },
      ],
      borderRadius,
      opacity,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOpacity: 0.2,
      shadowRadius: 10,
      elevation: 8,
    };
  });

  const menuButtonAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: showIntro ? 0 : 1,
      transform: [{ scale: showIntro ? 0 : 1 }],
    };
  });

  return (
    <Animated.View style={[styles.animatedContainer, animatedStyle]}>
      <Animated.View style={[styles.menuBtn, menuButtonAnimatedStyle]}>
        <TouchableOpacity
          onPress={() => navigation.openDrawer()}
          style={styles.menuBtnTouchable}
          activeOpacity={0.7}
          disabled={showIntro}
        >
          <Text style={styles.menuText}>☰</Text>
        </TouchableOpacity>
      </Animated.View>
      <ChatBotScreen
        navigation={navigation}
        onIntroStateChange={setShowIntro}
      />
    </Animated.View>
  );
}

function DrawerContent(props: any) {
  const progress = useDrawerProgress();
  const [activeTab, setActiveTab] = React.useState('history');

  const drawerAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(progress.value, [0, 1], [0, 1], 'clamp');
    const translateX = interpolate(progress.value, [0, 1], [-40, 0], 'clamp');

    return {
      opacity,
      transform: [{ translateX }],
    };
  });

  return (
    <Animated.View style={[styles.drawerContainer, drawerAnimatedStyle]}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'history' && styles.activeTab]}
            onPress={() => setActiveTab('history')}
          >
            <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
              History
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'settings' && styles.activeTab]}
            onPress={() => setActiveTab('settings')}
          >
            <Text style={[styles.tabText, activeTab === 'settings' && styles.activeTabText]}>
              Settings
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.contentContainer}>
          {activeTab === 'history' ? (
            <ConversationList {...props} />
          ) : (
            <SettingsScreen {...props} />
          )}
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

const renderDrawerContent = (props: any) => <DrawerContent {...props} />;

export default function DrawerNavigator() {
  return (
    <LinearGradient colors={['#fff', '#fff']} style={styles.gradientContainer}>
      <Drawer.Navigator
        drawerContent={renderDrawerContent}
        screenOptions={{
          headerShown: false,
          drawerType: 'slide',
          overlayColor: 'transparent',
          drawerStyle: { width: '60%', backgroundColor: 'transparent' },
        }}
        initialRouteName="ChatBot"
        backBehavior="none"
      >
        <Drawer.Screen name="ChatBot" component={Screens} />
      </Drawer.Navigator>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  animatedContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  drawerContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 6,
  },
  menuBtn: {
    position: 'absolute',
    top: 130,
    left: 20,
    zIndex: 99,
  },
  menuBtnTouchable: {
    backgroundColor: '#000',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeTabText: {
    color: '#000',
    fontWeight: '600',
  },
  menuText: {
    fontSize: 22,
    color: '#fff',
  },
  gradientContainer: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
  },
});