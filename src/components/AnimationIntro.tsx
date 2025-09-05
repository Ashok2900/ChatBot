import { memo } from 'react';
import { Platform, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
    interpolate,
    interpolateColor,
    runOnJS,
    useAnimatedReaction,
    useAnimatedStyle,
    useDerivedValue,
    useSharedValue,
    withDelay,
    withTiming,
} from 'react-native-reanimated';
import { ReText } from 'react-native-redash';
import Colors from '../constants/Colors';

interface AnimatedIntroProps {
    onAnimationComplete: () => void;
}

const content = [

    {
        title: "Let's discover.",
        bg: Colors.orange,
        fontColor: Colors.blue,
    },

    {
        title: 'ChatBot.',
        bg: Colors.green,
        fontColor: Colors.pink,
    },
];

const AnimatedIntro = ({ onAnimationComplete }: AnimatedIntroProps) => {
    const { width } = useWindowDimensions();
    const ballWidth = 34;
    const half = width / 2 - ballWidth / 2;

    const currentX = useSharedValue(half);
    const currentIndex = useSharedValue(0);
    const isAtStart = useSharedValue(true);
    const labelWidth = useSharedValue(0);
    const canGoToNext = useSharedValue(false);
    const opacity = useSharedValue(1);

    console.log('AnimatedIntro rendered');

    const newColorIndex = useDerivedValue(() => {
        if (!isAtStart.value) {
            return (currentIndex.value + 1) % content.length;
        }
        return currentIndex.value;
    }, [currentIndex]);

    const textStyle = useAnimatedStyle(() => {
        return {
            color: interpolateColor(
                currentX.value,
                [half, half + labelWidth.value / 2],
                [content[newColorIndex.value].fontColor, content[currentIndex.value].fontColor],
                'RGB'
            ),
            transform: [
                {
                    translateX: interpolate(
                        currentX.value,
                        [half, half + labelWidth.value / 2],
                        [half + 4, half - labelWidth.value / 2]
                    ),
                },
            ],
            opacity: opacity.value,
        };
    }, [currentIndex, currentX, opacity]);

    const ballStyle = useAnimatedStyle(() => {
        return {
            backgroundColor: interpolateColor(
                currentX.value,
                [half, half + labelWidth.value / 2],
                [content[newColorIndex.value].fontColor, content[currentIndex.value].fontColor],
                'RGB'
            ),
            transform: [{ translateX: currentX.value }],
            opacity: opacity.value,
        };
    }, [opacity]);

    const mask = useAnimatedStyle(
        () => ({
            backgroundColor: interpolateColor(
                currentX.value,
                [half, half + labelWidth.value / 2],
                [content[newColorIndex.value].bg, content[currentIndex.value].bg],
                'RGB'
            ),
            transform: [{ translateX: currentX.value }],
            width: width / 1.5,
            borderTopLeftRadius: 20,
            borderBottomLeftRadius: 20,
            opacity: opacity.value,
        }),
        [currentIndex, currentX, labelWidth, opacity]
    );

    const wrapperStyle = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(
            currentX.value,
            [half, half + labelWidth.value / 2],
            [content[newColorIndex.value].bg, content[currentIndex.value].bg],
            'RGB'
        ),
        opacity: opacity.value,
    }));

    const text = useDerivedValue(() => {
        const index = currentIndex.value;
        return content[index].title;
    }, [currentIndex]);

    useAnimatedReaction(
        () => labelWidth.value,
        (newWidth) => {
            currentX.value = withDelay(
                1000,
                withTiming(
                    half + newWidth / 2,
                    { duration: 800 },
                    (finished) => {
                        if (finished) {
                            canGoToNext.value = true;
                            isAtStart.value = false;
                        }
                    }
                )
            );
        },
        [labelWidth, currentX, half]
    );

    useAnimatedReaction(
        () => canGoToNext.value,
        (next) => {
            if (next) {
                canGoToNext.value = false;
                currentX.value = withDelay(
                    1000,
                    withTiming(
                        half,
                        { duration: 800 },
                        (finished) => {
                            if (finished) {
                                currentIndex.value = (currentIndex.value + 1) % content.length;
                                isAtStart.value = true;
                                if (currentIndex.value === 0) {
                                    opacity.value = withTiming(0, { duration: 500 }, () => {
                                        runOnJS(onAnimationComplete)();
                                    });
                                }
                            }
                        }
                    )
                );
            }
        },
        [currentX, labelWidth, opacity]
    );

    return (
        <Animated.View style={[styles.wrapper, wrapperStyle]}>
            <Animated.View style={[styles.content]}>
                <Animated.View style={[styles.ball, ballStyle]} />
                <Animated.View style={[styles.mask, mask]} />
                <ReText
                    onLayout={(e) => {
                        labelWidth.value = e.nativeEvent.layout.width + 4;
                    }}
                    style={[styles.title, textStyle]}
                    text={text}
                />
            </Animated.View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        flex: 1,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
    },
    mask: {
        zIndex: 1,
        position: 'absolute',
        left: '0%',
        height: 44,
        top:Platform.OS === 'android'? 20:0

    },
    ball: {
        width: 40,
        zIndex: 10,
        height: 40,
        backgroundColor: '#000',
        borderRadius: 20,
        position: 'absolute',
        left: '0%',
        top:Platform.OS === 'android'? 20:0
    },
    title: {
        fontSize: 36,
        fontWeight: '600',
        left: '0%',
        position: 'absolute',
    },
    content: {
        marginTop: 300,
        alignItems: 'center',
    },
});

export default memo(AnimatedIntro);