
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';

// Enable LayoutAnimation on Android safely
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function App() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  // Load history
  const loadHistory = async () => {
    try {
      const data = await AsyncStorage.getItem('history');
      if (data) setHistory(JSON.parse(data));
    } catch (e) {
      console.log('Error loading history');
    }
  };

  // Save history
  const saveHistory = async (newHistory) => {
    try {
      await AsyncStorage.setItem('history', JSON.stringify(newHistory));
    } catch (e) {
      console.log('Error saving history');
    }
  };

  // Play sound
  const playSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('./assets/click.mp3')
      );
      await sound.playAsync();

      // unload after playing (IMPORTANT)
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          sound.unloadAsync();
        }
      });

    } catch (e) {
      console.log("Sound error");
    }
  };

  // Button press
  const handlePress = (value) => {
    LayoutAnimation.easeInEaseOut();
    playSound();

    if (value === 'C') return clearAll();
    if (value === '=') return calculateResult();

    if (value === '√') {
      return setExpression(`Math.sqrt(${expression || 0})`);
    }

    if (value === 'x²') {
      return setExpression(`(${expression || 0})**2`);
    }

    if (value === '%') {
      return setExpression(`(${expression || 0})/100`);
    }

    setExpression((prev) => prev + value);
  };

  const clearAll = () => {
    setExpression('');
    setResult('');
  };

  const calculateResult = () => {
    try {
      let evalResult = eval(expression).toString();
      setResult(evalResult);

      const newHistory = [
        { exp: expression, res: evalResult },
        ...history,
      ].slice(0, 5);

      setHistory(newHistory);
      saveHistory(newHistory);

    } catch {
      setResult('Error');
    }
  };

  const renderButton = (value) => (
    <TouchableOpacity
      key={value}
      style={styles.button}
      onPress={() => handlePress(value)}
    >
      <Text style={styles.buttonText}>{value}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>

      {/* Display */}
      <View style={styles.display}>
        <Text style={styles.expression}>{expression || '0'}</Text>
        <Text style={styles.result}>{result}</Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttons}>
        {[
          'C', '√', 'x²', '/',
          '7', '8', '9', '*',
          '4', '5', '6', '-',
          '1', '2', '3', '+',
          '0', '.', '%', '='
        ].map(renderButton)}
      </View>

      {/* History */}
      <View style={styles.history}>
        <Text style={styles.historyTitle}>History</Text>
        {history.map((item, index) => (
          <Text key={index} style={styles.historyText}>
            {item.exp} = {item.res}
          </Text>
        ))}
      </View>

    </View>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 20,
    justifyContent: 'flex-end',
  },
  display: {
    marginBottom: 20,
  },
  expression: {
    color: '#aaa',
    fontSize: 24,
    textAlign: 'right',
  },
  result: {
    color: '#fff',
    fontSize: 42,
    textAlign: 'right',
    fontWeight: 'bold',
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  button: {
    width: '25%',
    padding: 20,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 22,
  },
  history: {
    marginTop: 20,
  },
  historyTitle: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 5,
  },
  historyText: {
    color: '#888',
  },
});