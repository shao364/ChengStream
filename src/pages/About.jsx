import React from 'react';
import {StyleSheet, View, ScrollView} from 'react-native';
import {Text} from 'react-native-paper';
import LinkText from '../components/LinkText';
import pkg from '../../package.json';

function AboutScreen({navigation, route}) {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.block}>
        <View style={styles.title}>
          <Text variant="titleLarge">ChengStream v{pkg.version}</Text>
        </View>
        <View>
          <Text variant="titleMedium">
            ChengStream 是 cheng 的个人版 Xbox / 云游戏串流客户端。
            {'\n'}
            ChengStream is cheng's personal Xbox / xCloud streaming client.
          </Text>
        </View>
        <View style={{marginTop: 8}}>
          <Text variant="titleMedium">
            基于 Geocld 的开源项目 XStreaming 修改，依 GNU AGPL-3.0 许可发布。
            {'\n'}
            Based on XStreaming by Geocld (GNU AGPL-3.0).
          </Text>
        </View>
      </View>

      <View style={styles.block}>
        <View style={styles.title}>
          <Text variant="titleLarge">本版仓库 / Repository</Text>
        </View>
        <View>
          <LinkText url={'https://github.com/shao364/ChengStream'}>
            https://github.com/shao364/ChengStream
          </LinkText>
        </View>
      </View>

      <View style={styles.block}>
        <View style={styles.title}>
          <Text variant="titleLarge">原作者 / Original author</Text>
        </View>
        <View>
          <Text variant="titleMedium">Geocld — XStreaming</Text>
        </View>
        <View>
          <LinkText url={'https://github.com/Geocld/XStreaming'}>
            https://github.com/Geocld/XStreaming
          </LinkText>
        </View>
      </View>

      <View style={styles.block}>
        <View style={styles.title}>
          <Text variant="titleLarge">License</Text>
        </View>
        <View>
          <Text variant="titleMedium">
            GNU AGPL-3.0 · 源码随本仓库一并公开
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  block: {
    marginBottom: 20,
  },
  title: {
    marginBottom: 10,
  },
});

export default AboutScreen;