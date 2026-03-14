import type { EffectCallback } from 'react';

declare module '@react-navigation/native' {
    export type NavigatorScreenParams<ParamList extends Record<string, any> = Record<string, any>> =
        | {
            screen?: keyof ParamList;
            params?: ParamList[keyof ParamList];
        }
        | undefined;

    export type CompositeScreenProps<A, B> = A & B;

    export type RouteProp<ParamList extends Record<string, any>, RouteName extends keyof ParamList> = {
        key: string;
        name: RouteName;
        params: ParamList[RouteName];
    };

    export function useNavigation<T = any>(): T;
    export function useRoute<T = any>(): T;
    export function useFocusEffect(effect: EffectCallback): void;
}
