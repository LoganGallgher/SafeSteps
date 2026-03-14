import React from 'react';
import { SafeAreaView, Text, StyleSheet } from 'react-native';

const HelloWorldScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>Hello World</Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  text: {
    fontSize: 32,
    fontWeight: '600',
    color: '#111827',
  },
});

export default HelloWorldScreen;