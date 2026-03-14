/**
 * Confetti Animation Component
 * Celebratory confetti animation for completed tasks
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

interface Particle {
    id: number;
    left: number;
    delay: number;
    duration: number;
}

const ConfettiAnimation: React.FC = () => {
    const particles: Particle[] = Array.from({ length: 50 }).map((_, i) => ({
        id: i,
        left: Math.random() * width,
        delay: Math.random() * 200,
        duration: 2000 + Math.random() * 1000,
    }));

    return (
        <View style={{ position: 'absolute', width, height, pointerEvents: 'none' }}>
            {particles.map((particle) => (
                <ConfettiParticle key={particle.id} particle={particle} />
            ))}
        </View>
    );
};

interface ConfettiParticleProps {
    particle: Particle;
}

const ConfettiParticle: React.FC<ConfettiParticleProps> = ({ particle }) => {
    const translateY = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(1)).current;
    const rotate = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(translateY, {
                toValue: height,
                duration: particle.duration,
                delay: particle.delay,
                useNativeDriver: true,
            }),
            Animated.timing(opacity, {
                toValue: 0,
                duration: particle.duration,
                delay: particle.delay,
                useNativeDriver: true,
            }),
            Animated.timing(rotate, {
                toValue: 360,
                duration: particle.duration,
                delay: particle.delay,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const colors = ['#06b6d4', '#34C759', '#f59e0b', '#FF3B30', '#8b5cf6'];
    const color = colors[particle.id % colors.length];

    return (
        <Animated.View
            style={{
                position: 'absolute',
                left: particle.left,
                top: 0,
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: color,
                transform: [{ translateY }, {
                    rotate: rotate.interpolate({
                        inputRange: [0, 360],
                        outputRange: ['0deg', '360deg'],
                    })
                }],
                opacity,
            }}
        />
    );
};

export default ConfettiAnimation;
